"""
Orquestador del Motor de IA Híbrido (Dixon-Coles + XGBoost).
"""
import logging
import json
from sqlalchemy.ext.asyncio import AsyncSession
from .features import FeatureEngineer
from app.ml.hybrid_engine import HybridEngine, get_ensemble_prediction
from app.ml.narrative_generator import get_narrative_generator

logger = logging.getLogger(__name__)

class PredictionPipeline:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.feature_engineer = FeatureEngineer(db)
        self.hybrid_engine = HybridEngine()
        self.narrative_gen = get_narrative_generator()

    async def generate(self, match_id: int):
        """
        Ejecuta el pipeline híbrido avanzado para un partido.
        """
        logger.info(f"🔮 Iniciando generación de predicción híbrida para match_id={match_id}")
        
        # 1. Extraer características base de la DB
        features = await self.feature_engineer.build_match_features(match_id)
        
        # 2. Ejecutar Motor Híbrido (Dixon-Coles + XGBoost)
        # Nota: HybridEngine.get_ensemble_prediction maneja internamente la lógica de pesos
        # Usamos 'elite' por defecto para obtener la respuesta completa
        hybrid_res = self.hybrid_engine.get_ensemble_prediction(str(match_id), user_tier='elite')
        
        # 3. Preparar contexto para la narrativa
        context = {
            'match_info': {
                'home_team': features.get('home_team_name'),
                'away_team': features.get('away_team_name'),
                'league': features.get('league_name'),
                'date': features.get('scheduled_at', 'Próximamente')
            },
            'top_features': hybrid_res.explainability.get('top_features', []) if hybrid_res.explainability else []
        }
        
        # 4. Generar narrativa con LLM (Ollama)
        narrative_data = await self.narrative_gen.generate_narrative(hybrid_res, context)
        
        # 5. Mapear al formato esperado por el PredictionService
        # Convertimos el JSON de la narrativa a string para guardarlo en la DB
        ai_reasoning = json.dumps(narrative_data, ensure_ascii=False) if isinstance(narrative_data, dict) else str(narrative_data)
        
        prediction = {
            'home_win_prob': hybrid_res.probs.get('home_win', 0.33),
            'draw_prob': hybrid_res.probs.get('draw', 0.33),
            'away_win_prob': hybrid_res.probs.get('away_win', 0.34),
            'predicted_score_home': hybrid_res.predicted_score_home,
            'predicted_score_away': hybrid_res.predicted_score_away,
            'confidence_score': hybrid_res.confidence,
            'confidence': "alta" if hybrid_res.confidence > 0.7 else "media" if hybrid_res.confidence > 0.45 else "baja",
            'pick': hybrid_res.outcome,
            'ev_value': hybrid_res.value_bet or 0.0,
            'stake_unit': 1.0, # Por ahora fijo, luego adaptativo
            'ai_reasoning': ai_reasoning,
            'model_version': hybrid_res.model_version
        }


        
        logger.info(f"✅ Predicción generada: {hybrid_res.outcome} (Confianza: {hybrid_res.confidence:.2%})")
        return prediction

