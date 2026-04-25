# backend/app/ml/hybrid_engine.py
import os
import json
import logging
from typing import Dict, Optional, Any, List
from datetime import datetime
import xgboost as xgb
import numpy as np
import pandas as pd
from pydantic import BaseModel
from psycopg2.extras import RealDictCursor

from app.config import settings
from app.core.database import get_db_pool
from app.ml.poisson_engine import get_dixon_coles_probs
from app.ml.feature_engineering import (
    calculate_momentum, 
    calculate_h2h_stats,
    calculate_injury_impact,
    calculate_weather_factor
)

logger = logging.getLogger(__name__)

class PredictionResponse(BaseModel):
    outcome: str
    confidence: float
    probs: Dict[str, float]
    predicted_score_home: int = 1
    predicted_score_away: int = 1
    value_bet: Optional[float] = None
    model_version: str
    explainability: Optional[Dict[str, Any]] = None

    model_config = {
        "protected_namespaces": ()
    }

class HybridEngine:
    def __init__(self):
        self.model: Optional[xgb.Booster] = None
        self.feature_names: Optional[List[str]] = None
        self.version_tag: Optional[str] = None
        self.db_pool = get_db_pool()
        self._load_latest_model()

    def _load_latest_model(self):
        """Carga el modelo más reciente desde el disco."""
        try:
            model_dir = os.path.join(os.getcwd(), "backend/app/ml/models")
            if not os.path.exists(model_dir):
                # Intentar ruta relativa alternativa
                model_dir = os.path.join(os.getcwd(), "app/ml/models")
                
            if not os.path.exists(model_dir):
                logger.warning(f"Directorio de modelos no encontrado")
                return

            metadata_files = [f for f in os.listdir(model_dir) if f.startswith("metadata_v") and f.endswith(".json")]
            if not metadata_files:
                logger.info("No se encontraron modelos entrenados.")
                return

            metadata_files.sort(reverse=True)
            latest_metadata_path = os.path.join(model_dir, metadata_files[0])
            
            with open(latest_metadata_path, 'r') as f:
                metadata = json.load(f)
            
            self.version_tag = metadata_files[0].replace("metadata_v", "").replace(".json", "")
            self.feature_names = metadata.get('feature_names')
            
            model_filename = f"ozmar_hybrid_v{self.version_tag}.json"
            model_path = os.path.join(model_dir, model_filename)
            
            if os.path.exists(model_path):
                self.model = xgb.Booster()
                self.model.load_model(model_path)
                logger.info(f"✅ Modelo híbrido cargado: {self.version_tag}")
            else:
                logger.error(f"Archivo de modelo no encontrado: {model_path}")
        except Exception as e:
            logger.error(f"Error cargando modelo ML: {e}")

    def _get_match_context(self, match_id: str) -> Dict[str, Any]:
        """Obtiene datos contextuales del partido para la inferencia."""
        conn = self.db_pool.getconn()
        try:
            with conn.cursor(cursor_factory=RealDictCursor) as cur:
                query = """
                    SELECT 
                        m.id, m.home_team_id, m.away_team_id,
                        m.home_xg, m.away_xg,
                        COALESCE(o.home_odds, 2.0) as home_odds,
                        COALESCE(o.away_odds, 3.0) as away_odds,
                        NULL as weather_condition,
                        FALSE as is_derby
                    FROM matches m
                    LEFT JOIN LATERAL (
                        SELECT home_odds, away_odds FROM match_odds 
                        WHERE match_id = m.id ORDER BY last_updated DESC LIMIT 1
                    ) o ON TRUE
                    WHERE m.id = %s
                """
                cur.execute(query, (match_id,))
                return cur.fetchone()
        except Exception as e:
            logger.error(f"Error fetching match context: {e}")
            return None
        finally:
            self.db_pool.putconn(conn)

    def _get_stored_prediction(self, match_id: str) -> Optional[Dict[str, Any]]:
        """Busca una predicción ya calculada en la base de datos."""
        conn = self.db_pool.getconn()
        try:
            with conn.cursor(cursor_factory=RealDictCursor) as cur:
                query = """
                    SELECT 
                        home_win_prob, draw_prob, away_win_prob,
                        predicted_score_home, predicted_score_away,
                        confidence_score, pick, ev_value, model_version,
                        ai_reasoning
                    FROM predictions
                    WHERE match_id = %s
                """
                cur.execute(query, (match_id,))
                return cur.fetchone()
        except Exception as e:
            logger.error(f"Error fetching stored prediction: {e}")
            return None
        finally:
            self.db_pool.putconn(conn)

    def _prepare_features(self, match_data: Dict[str, Any], poisson_pred: Dict[str, float]) -> np.ndarray:
        """Prepara el vector de entrada para XGBoost basado en los feature_names del modelo."""
        if not self.feature_names:
            return np.zeros((1, 10)) # Fallback

        # Mapeo de features reales
        features = {
            'poisson_home_win': poisson_pred['home_win_prob'],
            'poisson_draw': poisson_pred['draw_prob'],
            'poisson_away_win': poisson_pred['away_win_prob'],
            'momentum_home': 0.6, # Placeholder: requiere historial de partidos
            'momentum_away': 0.5, # Placeholder
            'h2h_advantage': calculate_h2h_stats(match_data['home_team_id'], match_data['away_team_id']),
            'injury_impact_home': 0.1, # Placeholder
            'injury_impact_away': 0.1, # Placeholder
            'weather_rain_factor': calculate_weather_factor(match_data.get('weather_condition')),
            'is_derby': int(match_data.get('is_derby', False)),
            'days_rest_home': 3,
            'days_rest_away': 4,
            'implied_prob_home': 1 / match_data['home_odds'] if match_data.get('home_odds') else 0.5,
            'implied_prob_away': 1 / match_data['away_odds'] if match_data.get('away_odds') else 0.3
        }

        # Asegurar que el orden coincida con el entrenamiento
        feature_vector = [features.get(name, 0.0) for name in self.feature_names]
        return np.array([feature_vector])

    def get_xgboost_prediction(self, match_id: str, poisson_pred: Dict[str, float]) -> Dict[str, float]:
        """Genera predicción usando el modelo XGBoost con datos reales."""
        if not self.model:
            return {'home_win': 0.33, 'draw': 0.33, 'away_win': 0.34}
        
        try:
            match_data = self._get_match_context(match_id)
            if not match_data:
                return {'home_win': 0.33, 'draw': 0.33, 'away_win': 0.34}

            X = self._prepare_features(match_data, poisson_pred)
            dmatrix = xgb.DMatrix(X, feature_names=self.feature_names)
            preds = self.model.predict(dmatrix)[0]
            
            return {
                'home_win': float(preds[2]),
                'draw': float(preds[1]),
                'away_win': float(preds[0])
            }
        except Exception as e:
            logger.error(f"Error en predicción XGBoost: {e}")
            return {'home_win': 0.33, 'draw': 0.33, 'away_win': 0.34}

    def calculate_context_weight(self, match_id: str) -> float:
        """Calcula el peso adaptativo para el ensemble."""
        # En el futuro, esto podría basarse en la volatilidad del mercado o eventos recientes
        return 0.2

    def calculate_ev(self, outcome: str, prob: float, match_id: str) -> Optional[float]:
        """Calcula el Valor Esperado (EV) comparando con cuotas de mercado reales."""
        match_data = self._get_match_context(match_id)
        if not match_data:
            return None
            
        market_odds = {
            'home_win': float(match_data.get('home_odds', 2.0)),
            'draw': 3.2, # Fallback
            'away_win': float(match_data.get('away_odds', 3.0))
        }
        
        odds = market_odds.get(outcome, 1.0)
        ev = (prob * odds) - 1
        return round(ev, 2) if ev > 0.02 else None

    def get_feature_importance(self, match_id: str) -> List[str]:
        """Retorna las features más influyentes."""
        if not self.model:
            return []
        scores = self.model.get_score(importance_type='gain')
        sorted_scores = sorted(scores.items(), key=lambda x: x[1], reverse=True)
        return [k for k, v in sorted_scores[:3]]

    def get_ensemble_prediction(self, match_id: str, user_tier: str) -> PredictionResponse:
        
        # 1. Intentar obtener predicción pre-calculada (v2.1-real-odds)
        stored = self._get_stored_prediction(match_id)
        if stored and stored['model_version'] == 'v2.1-real-odds':
            return PredictionResponse(
                outcome=stored['pick'] or "N/A",
                confidence=stored['confidence_score'] / 100.0 if stored['confidence_score'] > 1.0 else stored['confidence_score'],
                probs={
                    'home_win': stored['home_win_prob'],
                    'draw': stored['draw_prob'],
                    'away_win': stored['away_win_prob']
                },
                predicted_score_home=stored['predicted_score_home'],
                predicted_score_away=stored['predicted_score_away'],
                value_bet=stored['ev_value'],
                model_version=stored['model_version'],
                explainability={
                    "source": "database_precalculated",
                    "reasoning": stored['ai_reasoning']
                }
            )

        # 2. Si no hay pre-calculada, usar el motor dinámico
        # (Nota: poisson_engine tiene fallbacks hardcoded que deben corregirse)
        poisson_pred = get_dixon_coles_probs(match_id)
        
        # 3. Obtener predicción de ML contextual
        xgb_pred = self.get_xgboost_prediction(match_id, poisson_pred)
        
        # 4. Ponderación adaptativa
        context_factor = self.calculate_context_weight(match_id)
        
        weights = {
            'poisson': max(0.3, 0.7 - context_factor),
            'xgboost': min(0.7, 0.3 + context_factor)
        }
        
        # 5. Fusión ponderada
        final_probs = {
            'home_win': (poisson_pred['home_win_prob'] * weights['poisson'] + 
                        xgb_pred['home_win'] * weights['xgboost']),
            'draw': (poisson_pred['draw_prob'] * weights['poisson'] + 
                    xgb_pred['draw'] * weights['xgboost']),
            'away_win': (poisson_pred['away_win_prob'] * weights['poisson'] + 
                        xgb_pred['away_win'] * weights['xgboost'])
        }
        
        # 6. Resultado y confianza
        best_outcome = max(final_probs, key=final_probs.get)
        confidence = final_probs[best_outcome]
        
        # 7. Respuesta según tier
        if user_tier in ['elite', 'admin']:
            return PredictionResponse(
                outcome=best_outcome,
                confidence=round(confidence, 4),
                probs={k: round(v, 4) for k, v in final_probs.items()},
                predicted_score_home=poisson_pred.get('predicted_score_home', 1),
                predicted_score_away=poisson_pred.get('predicted_score_away', 1),
                value_bet=self.calculate_ev(best_outcome, confidence, match_id),
                model_version=f"ensemble_v3_{self.version_tag or 'base'}",
                explainability={
                    'poisson_weight': round(weights['poisson'], 2),
                    'xgboost_weight': round(weights['xgboost'], 2),
                    'top_features': self.get_feature_importance(match_id)
                }
            )
        else:
            return PredictionResponse(
                outcome=best_outcome,
                confidence=round(confidence, 2),
                probs={k: round(v, 2) for k, v in final_probs.items()},
                predicted_score_home=poisson_pred.get('predicted_score_home', 1),
                predicted_score_away=poisson_pred.get('predicted_score_away', 1),
                model_version="ensemble_v3_lite"
            )


# Singleton perezoso
_engine = None

def get_hybrid_engine() -> HybridEngine:
    global _engine
    if _engine is None:
        _engine = HybridEngine()
    return _engine

def get_ensemble_prediction(match_id: str, user_tier: str) -> PredictionResponse:
    return get_hybrid_engine().get_ensemble_prediction(match_id, user_tier)

