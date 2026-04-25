import asyncio
import logging
import sys
import os

# Añadir el path actual para que reconozca 'app'
sys.path.append(os.getcwd())

from app.database import async_session_maker
from app.services.prediction_service import PredictionService
from app.ml.hybrid_engine import HybridEngine

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

async def test_prediction(match_id: int):
    logger.info(f"🚀 Probando predicción para el partido {match_id}")
    
    async with async_session_maker() as session:
        service = PredictionService()
        
        # 1. Probar el motor híbrido directamente
        engine = HybridEngine()
        logger.info("🧠 Motor Híbrido cargado.")
        
        # Necesitamos probs de Poisson (mockeadas en poisson_engine por ahora)
        from app.ml.poisson_engine import get_dixon_coles_probs
        poisson_probs = get_dixon_coles_probs(str(match_id))
        logger.info(f"📊 Probs Poisson: {poisson_probs}")
        
        # Obtener predicción XGBoost
        xg_probs = engine.get_xgboost_prediction(str(match_id), poisson_probs)
        logger.info(f"🤖 Probs XGBoost: {xg_probs}")
        
        # Probar el servicio completo (incluyendo narrativa con fallback)
        try:
            prediction = await service.predict_match(session, match_id)
            if prediction:
                logger.info(f"✅ Predicción generada exitosamente!")
                logger.info(f"Resultado sugerido (Pick): {prediction.pick}")
                logger.info(f"Confianza: {prediction.confidence_score:.2%}")
                if prediction.ai_reasoning:
                    logger.info(f"📝 Narrativa: {prediction.ai_reasoning[:100]}...")
                else:
                    logger.info("⚠️ No se generó narrativa.")
            else:
                logger.error("❌ No se pudo generar la predicción.")
        except Exception as e:
            logger.error(f"❌ Error durante la predicción del servicio: {e}")

if __name__ == "__main__":
    match_id = 32 # El que encontramos en la DB
    if len(sys.argv) > 1:
        match_id = int(sys.argv[1])
    
    asyncio.run(test_prediction(match_id))
