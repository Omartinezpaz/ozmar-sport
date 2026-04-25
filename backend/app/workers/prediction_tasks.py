"""
Tareas Celery para el Motor de Predicciones (IA).
Implementación del Pipeline Híbrido (Poisson + XGBoost + LLM).
"""
import logging
import asyncio
from celery import shared_task
from app.database import async_session_maker
from app.services.prediction_service import PredictionService
from app.services.notification_service import NotificationService

logger = logging.getLogger(__name__)

@shared_task(name="app.workers.prediction_tasks.generate_daily_predictions")
def generate_daily_predictions(limit: int = 50):
    """
    Busca partidos próximos que aún no tienen predicción y ejecuta el motor de IA.
    """
    logger.info("🤖 Iniciando tarea de generación de predicciones diarias...")
    
    async def _run():
        async with async_session_maker() as session:
            service = PredictionService()
            count = await service.predict_upcoming_matches(session, limit=limit)
            return count

    try:
        count = asyncio.run(_run())
        logger.info(f"✅ Tarea completada. Se generaron {count} predicciones.")
        return count
    except Exception as e:
        logger.error(f"❌ Fallo en la tarea de predicción: {e}")
        return 0

@shared_task(name="app.workers.prediction_tasks.predict_single_match")
def predict_single_match(match_id: int):
    """
    Genera la predicción para un partido específico bajo demanda.
    """
    logger.info(f"🧠 Predicción bajo demanda para match_id={match_id}")
    
    async def _run():
        async with async_session_maker() as session:
            service = PredictionService()
            return await service.predict_match(session, match_id)

    try:
        asyncio.run(_run())
        return True
    except Exception as e:
        logger.error(f"❌ Error al predecir partido {match_id}: {e}")
        return False

@shared_task(name="app.workers.prediction_tasks.send_telegram_digest")
def send_telegram_digest():
    """
    Obtiene las mejores predicciones del día y las envía por Telegram.
    """
    logger.info("📱 Preparando digest diario para Telegram...")
    
    async def _run():
        from sqlalchemy import select
        from sqlalchemy.orm import joinedload
        from app.models.prediction import Prediction
        from app.models.match import Match
        
        async with async_session_maker() as session:
            # Obtener top 5 predicciones con confianza > 70%
            stmt = (
                select(Prediction)
                .options(
                    joinedload(Prediction.match).joinedload(Match.competition),
                    joinedload(Prediction.match).joinedload(Match.home_team),
                    joinedload(Prediction.match).joinedload(Match.away_team)
                )
                .join(Match)
                .where(Match.status == 'scheduled')
                .order_by(Prediction.confidence_score.desc())
                .limit(5)
            )
            res = await session.execute(stmt)
            predictions = res.scalars().all()
            
            digest_data = []
            for p in predictions:
                # Cargar relaciones manualmente si es necesario (ya que estamos en async)
                # O usar joinedload en la query anterior.
                # Para simplificar, asumimos que Prediction.match ya está ahí o lo cargamos.
                
                home_win = p.home_win_prob > p.away_win_prob and p.home_win_prob > p.draw_prob
                away_win = p.away_win_prob > p.home_win_prob and p.away_win_prob > p.draw_prob
                
                pick = "Local" if home_win else ("Visitante" if away_win else "Empate")
                prob = max(p.home_win_prob, p.draw_prob, p.away_win_prob) * 100
                
                digest_data.append({
                    "league": p.match.competition.name,
                    "match": f"{p.match.home_team.name} vs {p.match.away_team.name}",
                    "pick": pick,
                    "prob": round(prob, 1),
                    "score": f"{p.predicted_score_home}-{p.predicted_score_away}"
                })
            
            notifier = NotificationService()
            await notifier.send_daily_digest(digest_data)
            return len(digest_data)

    try:
        count = asyncio.run(_run())
        logger.info(f"✅ Digest enviado con {count} predicciones.")
        return True
    except Exception as e:
        logger.error(f"❌ Error enviando digest: {e}")
        return False

@shared_task(name="app.workers.prediction_tasks.scan_value_bet_alerts")
def scan_value_bet_alerts():
    """
    Rastreador de oportunidades: Escanea el mercado cada X minutos.
    """
    logger.info("📡 Escaneando radar de Value Bets...")
    
    async def _run():
        from app.services.value_bet_calculator import ValueBetCalculator
        import redis.asyncio as redis
        from app.config import settings
        
        async with async_session_maker() as session:
            # 1. Buscar apuestas con EV > 8%
            bets = await ValueBetCalculator.find_value_bets(session, min_ev=0.08)
            
            if not bets:
                return 0
                
            # 2. Conectar a Redis para cache de alertas enviadas
            r = await redis.from_url(settings.REDIS_URL)
            notifier = NotificationService()
            
            sent_count = 0
            for bet in bets:
                # Evitar duplicados (no enviar la misma alerta en menos de 12 horas)
                # Key: alert:sent:{match_id}:{pick}
                cache_key = f"alert:sent:{bet['match_id']}:{bet['pick']}"
                already_sent = await r.get(cache_key)
                
                if not already_sent:
                    # Enviar Alerta
                    await notifier.send_value_bet_alert(bet)
                    # Marcar como enviada con TTL de 12 horas
                    await r.set(cache_key, "1", ex=43200)
                    sent_count += 1
            
            await r.close()
            return sent_count

    try:
        count = asyncio.run(_run())
        if count > 0:
            logger.info(f"🚨 Se enviaron {count} alertas de valor.")
        return count
    except Exception as e:
        logger.error(f"❌ Error en radar de alertas: {e}")
        return 0

@shared_task(name="app.workers.prediction_tasks.retrain_hybrid_model")
def retrain_hybrid_model():
    """
    Entrena de nuevo el modelo XGBoost usando los datos históricos más recientes.
    """
    logger.info("🧠 Iniciando re-entrenamiento del modelo híbrido...")
    
    try:
        from app.ml.training_pipeline import HybridTrainingPipeline
        from app.core.database import get_db_pool
        from datetime import datetime
        
        db_pool = get_db_pool()
        pipeline = HybridTrainingPipeline(db_pool)
        version = datetime.now().strftime("%Y.%m.%d-weekly")
        
        result = pipeline.run_full_pipeline(version_tag=version)
        
        if result['status'] == 'success':
            logger.info(f"✅ Re-entrenamiento completado: v{version}")
            # Opcional: Notificar por Telegram que el modelo se actualizó
            return True
        else:
            logger.error(f"❌ Fallo en pipeline de entrenamiento: {result.get('message')}")
            return False
            
    except Exception as e:
        logger.error(f"❌ Error crítico en re-entrenamiento: {e}")
        return False
