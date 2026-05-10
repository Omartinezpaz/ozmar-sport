import os
import json
import logging
from pathlib import Path
from typing import Dict, Optional, Any, List
from datetime import datetime

import xgboost as xgb
import numpy as np
from pydantic import BaseModel
from sqlalchemy import select, text, and_
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.config import settings
from app.ml.poisson_engine import get_dixon_coles_probs
from app.ai.features import MatchFeatures, FeatureEngineer
from app.ai.models import get_dixon_coles_model
from app.models.match import Match
from app.models.prediction import Prediction
from app.models.odds import MatchOdds

logger = logging.getLogger(__name__)

# ─── Tipos ────────────────────────────────────────────────────────────────────

ProbDict     = Dict[str, float]
MatchContext = Dict[str, Any]

# ─── Constantes ───────────────────────────────────────────────────────────────

_MODEL_DIRS = [
    Path("backend/app/ml/models"),
    Path("app/ml/models"),
]
_UNIFORM_PROBS: ProbDict = {'home_win': 0.33, 'draw': 0.33, 'away_win': 0.34}
_CACHED_VERSION    = 'v2.1-real-odds'
_EV_MIN_THRESHOLD  = 0.02
_CONTEXT_WEIGHT    = 0.20

class PredictionResponse(BaseModel):
    outcome: str
    confidence: float
    probs: Dict[str, float]
    predicted_score_home: int = 1
    predicted_score_away: int = 1
    over_25_prob: float = 0.0
    btts_prob: float = 0.0
    value_bet: Optional[float] = None
    model_version: str
    explainability: Optional[Dict[str, Any]] = None

    model_config = {
        "protected_namespaces": ()
    }

class HybridEngine:
    """Ensemble ponderado de Dixon-Coles (Poisson) y XGBoost."""

    def __init__(self) -> None:
        self.model:         Optional[xgb.Booster]  = None
        self.feature_names: Optional[List[str]]    = None
        self.version_tag:   Optional[str]           = None
        self._load_latest_model()

    # ── Carga de modelo ───────────────────────────────────────────────────────

    def _load_latest_model(self) -> None:
        """Carga el modelo XGBoost más reciente desde disco."""
        model_dir = self._resolve_model_dir()
        if model_dir is None:
            logger.warning("Directorio de modelos no encontrado — se usará solo Dixon-Coles")
            return

        try:
            # Buscar archivos que empiecen con 'metadata_v' o 'meta_v'
            # Usamos una clave de ordenación que extraiga la versión real después del prefijo
            metadata_files = sorted(
                [f for f in os.listdir(model_dir) if (f.startswith('metadata_v') or f.startswith('meta_v')) and f.endswith('.json')],
                key=lambda x: x.replace('metadata_v', '').replace('meta_v', '').replace('.json', ''),
                reverse=True,
            )
            
            if not metadata_files:
                logger.info("No se encontraron modelos entrenados.")
                return

            metadata_path = model_dir / metadata_files[0]
            with open(metadata_path) as f:
                metadata = json.load(f)

            # Extraer tag de versión de forma flexible (v2026.04.24-001)
            v_tag = metadata_files[0].replace('metadata_v', '').replace('meta_v', '').replace('.json', '')
            self.version_tag   = v_tag
            self.feature_names = metadata.get('features') or metadata.get('feature_names')

            # Intentar cargar con múltiples prefijos posibles
            possible_names = [
                f"hybrid_v{v_tag}.json",
                f"ozmar_hybrid_v{v_tag}.json",
                f"booster_v{v_tag}.json"
            ]
            
            loaded = False
            for model_name in possible_names:
                model_path = model_dir / model_name
                if model_path.exists():
                    self.model = xgb.Booster()
                    self.model.load_model(str(model_path))
                    logger.info("✅ Modelo híbrido cargado exitosamente: %s", model_name)
                    loaded = True
                    break
            
            if not loaded:
                logger.error("No se encontró el archivo del booster (.json) para la versión: %s", v_tag)
                
        except OSError as exc:
            logger.error("Error de E/S cargando modelo: %s", exc)
        except Exception as exc:
            logger.error("Error inesperado cargando modelo XGBoost: %s", exc)

    @staticmethod
    def _resolve_model_dir() -> Optional[Path]:
        """Busca el directorio de modelos en ubicaciones conocidas."""
        cwd = Path.cwd()
        for candidate in _MODEL_DIRS:
            full = cwd / candidate
            if full.exists():
                return full
        return None

    async def _get_stored_prediction(
        self, db: AsyncSession, match_id: int
    ) -> Optional[dict]:
        """Busca una predicción ya calculada en la base de datos."""
        try:
            stmt   = select(Prediction).where(Prediction.match_id == match_id)
            result = await db.execute(stmt)
            pred   = result.scalar_one_or_none()
            if pred is None:
                return None
            return {
                'home_win_prob':        pred.home_win_prob,
                'draw_prob':            pred.draw_prob,
                'away_win_prob':        pred.away_win_prob,
                'predicted_score_home': pred.predicted_score_home,
                'predicted_score_away': pred.predicted_score_away,
                'confidence_score':     pred.confidence_score,
                'pick':                 pred.pick,
                'ev_value':             pred.ev_value,
                'model_version':        pred.model_version,
                'ai_reasoning':         pred.ai_reasoning,
            }
        except Exception as exc:
            logger.error("Error obteniendo predicción almacenada %d: %s", match_id, exc)
            return None

    def _prepare_features(self, features: MatchFeatures, poisson_pred: Dict[str, float]) -> np.ndarray:
        """Prepara el vector de entrada para XGBoost."""
        if not self.feature_names:
            return np.zeros((1, 10))

        # Mapeo de features desde el objeto MatchFeatures
        # NOTA: Usamos nombres que coincidan con los esperados por el modelo v2026.05
        data = {
            'poisson_home_win':   poisson_pred.get('home_win_prob', 0.33),
            'poisson_draw':       poisson_pred.get('draw_prob',     0.33),
            'poisson_away_win':   poisson_pred.get('away_win_prob', 0.34),
            'home_elo':           features.home_elo,
            'away_elo':           features.away_elo,
            'home_avg_gf':        features.home_avg_gf,
            'home_avg_ga':        features.home_avg_ga,
            'away_avg_gf':        features.away_avg_gf,
            'away_avg_ga':        features.away_avg_ga,
            'implied_prob_h':     1.0 / features.home_odds if features.home_odds > 0 else 0.5,
            'implied_prob_a':     1.0 / features.away_odds if features.away_odds > 0 else 0.3,
            'implied_prob_home':  1.0 / features.home_odds if features.home_odds > 0 else 0.5,
            'implied_prob_away':  1.0 / features.away_odds if features.away_odds > 0 else 0.3,
            'is_derby':           int(features.is_derby),
            'momentum_home':      features.momentum_home,
            'momentum_away':      features.momentum_away,
            'h2h_advantage':      features.h2h_advantage,
            'injury_home':        features.injury_home,
            'injury_away':        features.injury_away,
            'injury_impact_home': features.injury_home,
            'injury_impact_away': features.injury_away,
            'days_rest_h':        features.days_rest_h,
            'days_rest_a':        features.days_rest_a,
            'days_rest_home':     features.days_rest_h,
            'days_rest_away':     features.days_rest_a,
            'weather_factor':      features.weather_factor,
            'weather_rain_factor': features.weather_factor,
        }

        # Asegurar que el orden coincida con el entrenamiento
        feature_vector = [data.get(name, 0.0) for name in self.feature_names]
        return np.array([feature_vector])

    async def _xgboost_probs(
        self, features: MatchFeatures, poisson_pred: ProbDict
    ) -> ProbDict:
        """Genera predicción usando el modelo XGBoost."""
        if not self.model:
            return dict(_UNIFORM_PROBS)

        try:
            X       = self._prepare_features(features, poisson_pred)
            dmatrix = xgb.DMatrix(X, feature_names=self.feature_names)
            preds   = self.model.predict(dmatrix)[0]
            return {
                'home_win': float(preds[2]),
                'draw':     float(preds[1]),
                'away_win': float(preds[0]),
            }
        except Exception as exc:
            logger.error("Error en inferencia XGBoost para match %d: %s", features.match_id, exc)
            return dict(_UNIFORM_PROBS)

    def _calculate_ev(
        self, outcome: str, prob: float, features: MatchFeatures
    ) -> Optional[float]:
        """Calcula el Valor Esperado (EV) comparando con cuotas de mercado."""
        market_odds: dict[str, float] = {
            'home_win': features.home_odds,
            'draw':     features.draw_odds,
            'away_win': features.away_odds,
        }
        ev = (prob * market_odds.get(outcome, 1.0)) - 1.0
        return round(ev, 2) if ev > _EV_MIN_THRESHOLD else None

    def _top_features(self) -> List[str]:
        """Retorna las features más influyentes según ganancia (gain)."""
        if not self.model:
            return []
        scores = self.model.get_score(importance_type='gain')
        return [k for k, _ in sorted(scores.items(), key=lambda x: x[1], reverse=True)[:3]]

    @staticmethod
    def _ensemble_weights(context_factor: float) -> tuple[float, float]:
        """Devuelve (w_poisson, w_xgboost). Suma = 1."""
        w_xgb = min(0.7, 0.3 + context_factor)
        return round(1.0 - w_xgb, 2), round(w_xgb, 2)

    @staticmethod
    def _normalize_confidence(raw: float) -> float:
        """Pasa confidence_score de escala 0–100 a 0–1 si es necesario."""
        return raw / 100.0 if raw > 1.0 else raw

    async def get_ensemble_prediction(
        self,
        db: AsyncSession,
        features: MatchFeatures,
        user_tier: str
    ) -> PredictionResponse:
        """
        Genera la predicción ensemble para un partido.

        Flujo:
          1. Intenta devolver predicción pre-calculada (caché DB).
          2. Ejecuta Dixon-Coles + XGBoost y pondera el ensemble.
        """
        # 1. Caché
        stored = await self._get_stored_prediction(db, features.match_id)
        if stored and stored['model_version'] == _CACHED_VERSION:
            return PredictionResponse(
                outcome              = stored['pick'] or 'N/A',
                confidence           = self._normalize_confidence(stored['confidence_score']),
                probs                = {
                    'home_win': stored['home_win_prob'],
                    'draw':     stored['draw_prob'],
                    'away_win': stored['away_win_prob'],
                },
                predicted_score_home = stored['predicted_score_home'],
                predicted_score_away = stored.get('predicted_score_away', 1),
                value_bet            = stored['ev_value'],
                model_version        = stored['model_version'],
                explainability       = {
                    'source':    'database_precalculated',
                    'reasoning': stored['ai_reasoning'],
                },
            )

        # 2. Dixon-Coles (Poisson)
        dc_model    = get_dixon_coles_model()
        poisson_res = dc_model.predict_outcome_probs(features.to_dict())

        poisson_pred = {
            'home_win_prob': poisson_res.home_win_prob,
            'draw_prob':     poisson_res.draw_prob,
            'away_win_prob': poisson_res.away_win_prob,
        }

        # 3. XGBoost
        xgb_pred = await self._xgboost_probs(features, poisson_pred)

        # 4. Fusión ponderada
        w_poisson, w_xgb = self._ensemble_weights(_CONTEXT_WEIGHT)

        final_probs: ProbDict = {
            'home_win': poisson_pred['home_win_prob'] * w_poisson + xgb_pred['home_win'] * w_xgb,
            'draw':     poisson_pred['draw_prob']     * w_poisson + xgb_pred['draw']     * w_xgb,
            'away_win': poisson_pred['away_win_prob'] * w_poisson + xgb_pred['away_win'] * w_xgb,
        }

        # 5. Resultado y confianza
        best_outcome = max(final_probs, key=final_probs.__getitem__)
        confidence   = final_probs[best_outcome]
        is_elite     = user_tier in {'elite', 'admin'}
        precision    = 4 if is_elite else 2

        return PredictionResponse(
            outcome              = best_outcome,
            confidence           = round(confidence, precision),
            probs                = {k: round(v, precision) for k, v in final_probs.items()},
            predicted_score_home = poisson_res.predicted_score_home,
            predicted_score_away = poisson_res.predicted_score_away,
            value_bet            = self._calculate_ev(best_outcome, confidence, features) if is_elite else None,
            model_version        = f"ensemble_v3_{self.version_tag or 'base'}" if is_elite else 'ensemble_v3_lite',
            explainability       = {
                'poisson_weight': w_poisson,
                'xgboost_weight': w_xgb,
                'top_features':   self._top_features(),
            } if is_elite else None,
        )


# ─── Singleton ────────────────────────────────────────────────────────────────

_engine: Optional[HybridEngine] = None


def get_hybrid_engine() -> HybridEngine:
    global _engine
    if _engine is None:
        _engine = HybridEngine()
    return _engine


async def get_ensemble_prediction(
    db: AsyncSession, match_id: int, user_tier: str
) -> PredictionResponse:
    """Helper global que orquesta la extracción de features y la predicción."""
    engine   = get_hybrid_engine()
    engineer = FeatureEngineer(db)
    features = await engineer.build_match_features(match_id)
    return await engine.get_ensemble_prediction(db, features, user_tier)

