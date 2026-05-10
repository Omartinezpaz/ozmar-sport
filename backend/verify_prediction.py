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
        
        # 1. Probar el motor hbrido directamente
        from app.ai.features import FeatureEngineer
        engineer = FeatureEngineer(session)
        features = await engineer.build_match_features(match_id)
        logger.info(f"📋 Features para match {match_id}: {features.to_dict()}")
        
        engine = HybridEngine()
        logger.info("🧠 Motor Híbrido cargado.")
        
        # Generar prediccin ensemble
        prediction_res = await engine.get_ensemble_prediction(session, features, user_tier='elite')
        logger.info(f"📊 Resultado Ensemble: {prediction_res.outcome} (Confianza: {prediction_res.confidence})")
        logger.info(f"📈 Probabilidades: {prediction_res.probs}")
        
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

async def get_valid_match_id():
    from app.models.match import Match
    from sqlalchemy import select
    async with async_session_maker() as session:
        stmt = select(Match.id).limit(1)
        result = await session.execute(stmt)
        return result.scalar()

async def main():
    target_match_id = None
    if len(sys.argv) > 1:
        target_match_id = int(sys.argv[1])
    else:
        logger.info("🔍 Buscando un match_id válido en la base de datos...")
        target_match_id = await get_valid_match_id()
    
    if target_match_id is None:
        logger.error("❌ No se encontraron partidos en la base de datos.")
        return

    await test_prediction(target_match_id)

if __name__ == "__main__":
    asyncio.run(main())
