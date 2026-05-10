"""
Orquestador del Motor de IA Híbrido (Dixon-Coles + XGBoost).
"""
from __future__ import annotations

import json
import logging
from typing import Any

from sqlalchemy.ext.asyncio import AsyncSession

from app.ml.hybrid_engine import get_hybrid_engine
from app.ml.narrative_generator import get_narrative_generator
from .features import FeatureEngineer

logger = logging.getLogger(__name__)

# ─── Tipos ────────────────────────────────────────────────────────────────────

PredictionResult = dict[str, Any]

# ─── Constantes ───────────────────────────────────────────────────────────────

_CONFIDENCE_HIGH   = 0.55
_CONFIDENCE_MEDIUM = 0.40
_DEFAULT_TIER      = 'elite'
_DEFAULT_STAKE     = 1.0   # TODO: reemplazar con kelly adaptativo


def _confidence_label(score: float) -> str:
    if score > _CONFIDENCE_HIGH:   return 'alta'
    if score > _CONFIDENCE_MEDIUM: return 'media'
    return 'baja'


def _serialize_narrative(narrative: Any) -> str:
    if isinstance(narrative, dict):
        return json.dumps(narrative, ensure_ascii=False)
    return str(narrative)


# ─── Pipeline ─────────────────────────────────────────────────────────────────

class PredictionPipeline:
    """
    Pipeline híbrido: extrae features → Dixon-Coles + XGBoost → narrativa LLM.
    """

    def __init__(self, db: AsyncSession) -> None:
        self.db               = db
        self.feature_engineer = FeatureEngineer(db)
        self.hybrid_engine    = get_hybrid_engine()
        self.narrative_gen    = get_narrative_generator()

    async def generate(self, match_id: int, include_narrative: bool = True) -> PredictionResult:
        """
        Ejecuta el pipeline completo para un partido y devuelve el resultado
        listo para persistir via PredictionService.

        Args:
            match_id: ID del partido en la base de datos.
            include_narrative: Si es True, genera la narrativa usando LLM (costoso).

        Returns:
            Diccionario con probabilidades, pick, confianza y narrativa.
        """
        logger.info("Iniciando predicción híbrida para match_id=%d", match_id)

        # 1. Features
        features = await self.feature_engineer.build_match_features(match_id)

        # 2. Ensemble Dixon-Coles + XGBoost
        hybrid_res = await self.hybrid_engine.get_ensemble_prediction(
            self.db, features, user_tier=_DEFAULT_TIER
        )

        # 3. Contexto para narrativa
        context: dict[str, Any] = {
            'match_info': {
                'home_team': features.home_team_name,
                'away_team': features.away_team_name,
                'league':    features.league_name,
                'date':      features.scheduled_at.strftime('%Y-%m-%d %H:%M') if features.scheduled_at else 'Próximamente',
            },
            'top_features': (
                hybrid_res.explainability.get('top_features', [])
                if hybrid_res.explainability else []
            ),
        }

        # 4. Narrativa LLM (Ollama) - Solo si se solicita
        narrative_data = None
        if include_narrative:
            narrative_data = await self.narrative_gen.generate_narrative(hybrid_res, context)
        else:
            logger.debug("Omitiendo generación de narrativa (modo optimizado)")

        # 5. Mapear al formato de PredictionService
        probs = hybrid_res.probs
        prediction: PredictionResult = {
            'home_win_prob':        probs.get('home_win', 0.33),
            'draw_prob':            probs.get('draw',     0.33),
            'away_win_prob':        probs.get('away_win', 0.34),
            'predicted_score_home': hybrid_res.predicted_score_home,
            'predicted_score_away': hybrid_res.predicted_score_away,
            'confidence_score':     hybrid_res.confidence,
            'confidence':           _confidence_label(hybrid_res.confidence),
            'pick':                 hybrid_res.outcome,
            'ev_value':             hybrid_res.value_bet or 0.0,
            'stake_unit':           _DEFAULT_STAKE,
            'ai_reasoning':         _serialize_narrative(narrative_data) if narrative_data else None,
            'model_version':        hybrid_res.model_version,
        }

        logger.info(
            "Predicción generada: %s (confianza: %.1f%%)",
            hybrid_res.outcome,
            hybrid_res.confidence * 100,
        )
        return prediction
