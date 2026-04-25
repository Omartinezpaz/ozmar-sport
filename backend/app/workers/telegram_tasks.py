import logging
import asyncio
from celery import shared_task
from sqlalchemy import select
from sqlalchemy.orm import joinedload
from app.database import async_session_maker
from app.models.user import User
from app.models.prediction import Prediction
from app.models.match import Match
from app.services.notification_service import NotificationService

logger = logging.getLogger(__name__)

@shared_task(name="app.workers.telegram_tasks.send_pick_alert_telegram")
def send_pick_alert_telegram(prediction_id: int):
    """
    Tarea Celery para enviar una alerta de pick específico por Telegram.
    """
    logger.info(f"📱 Iniciando tarea de alerta Telegram para prediction_id={prediction_id}")
    
    async def _run():
        async with async_session_maker() as session:
            # 1. Obtener predicción con relaciones necesarias
            stmt = (
                select(Prediction)
                .options(
                    joinedload(Prediction.match).joinedload(Match.home_team),
                    joinedload(Prediction.match).joinedload(Match.away_team)
                )
                .where(Prediction.id == prediction_id)
            )
            res = await session.execute(stmt)
            pred = res.scalar_one_or_none()
            
            if not pred:
                logger.warning(f"⚠️ Predicción {prediction_id} no encontrada.")
                return False
                
            # Solo alertamos si tiene confianza o EV positivo
            if pred.confidence not in ["alta", "value"] and pred.ev_value < 0.05:
                logger.info(f"ℹ️ Predicción {prediction_id} no cumple criterios de alerta.")
                return False

            # 2. Formatear datos para el servicio de notificación
            pred_data = {
                "match_name": f"{pred.match.home_team.name} vs {pred.match.away_team.name}",
                "pick": pred.pick or "Sin Pick",
                "odds": pred.odds_taken,
                "ev": round(pred.ev_value * 100, 1),
                "confidence": pred.confidence.capitalize(),
                "kickoff": pred.match.scheduled_at.strftime("%H:%M")
            }

            # 3. Enviar vía NotificationService
            notifier = NotificationService()
            await notifier.send_pick_alert(pred_data)
            return True

    try:
        success = asyncio.run(_run())
        if success:
            logger.info(f"✅ Alerta Telegram enviada para predicción {prediction_id}")
        return success
    except Exception as e:
        logger.error(f"❌ Error en tarea de alerta Telegram: {e}")
        return False
