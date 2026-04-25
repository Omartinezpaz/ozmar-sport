import asyncio
import logging
from app.workers.notification_tasks import notify_user_pick_settlement, broadcast_vip_prediction
from app.database import async_session_maker
from sqlalchemy import select
from app.models.user import User

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

async def run_test():
    async with async_session_maker() as db:
        # Intentar obtener el primer usuario con Telegram ID para una prueba real
        result = await db.execute(select(User).where(User.telegram_id.is_not(None)))
        user = result.scalar_one_or_none()
        
        if not user:
            # Si no hay, intentamos con el primer usuario y notificamos que debe vincularse
            result = await db.execute(select(User))
            user = result.scalars().first()
            if not user:
                logger.error("❌ No hay usuarios en la base de datos.")
                return
            logger.warning(f"⚠️ Usuario {user.email} no tiene Telegram vinculado. La prueba fallará pero registrará logs.")
        
        logger.info(f"🚀 Iniciando prueba para usuario: {user.email} (ID: {user.id})")
        
        # 1. Probar liquidación de pick
        logger.info("📡 Enviando notificación de liquidación...")
        notify_user_pick_settlement.delay(
            user.id, 
            "Real Madrid vs Barcelona", 
            "won", 
            2.50
        )
        
        # 2. Probar alerta VIP
        logger.info("📡 Enviando alerta VIP...")
        broadcast_vip_prediction.delay(
            "Manchester City vs Chelsea",
            "Over 2.5 Goles",
            "high"
        )
        
        logger.info("✅ Tareas de Celery enviadas. Revisa los logs de Celery worker y tu Telegram.")

if __name__ == "__main__":
    asyncio.run(run_test())
