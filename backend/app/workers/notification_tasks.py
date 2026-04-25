from app.workers.celery_app import celery_app
from app.services.notification_service import NotificationService
from app.database import async_session_maker
from sqlalchemy import select
from app.models.user import User
import asyncio
import logging

logger = logging.getLogger(__name__)

@celery_app.task(name="notify_user_pick_settlement")
def notify_user_pick_settlement(user_id: int, match_name: str, result: str, pnl: float):
    """Tarea asíncrona para notificar liquidación de picks."""
    asyncio.run(NotificationService.notify_pick_settled(user_id, match_name, result, pnl))

@celery_app.task(name="broadcast_vip_prediction")
def broadcast_vip_prediction(match_name: str, pick: str, confidence: str):
    """Tarea masiva para notificar nuevas predicciones VIP."""
    
    async def _run():
        async with async_session_maker() as db:
            # Obtener usuarios Pro/Elite con notificaciones activas
            result = await db.execute(
                select(User).where(
                    User.role.in_(['pro', 'elite']),
                    User.telegram_id.is_not(None)
                )
            )
            users = result.scalars().all()
            
            msg = await NotificationService.notify_vip_prediction(match_name, pick, confidence)
            
            for user in users:
                await NotificationService.send_telegram_notification(user.id, msg)
                
    asyncio.run(_run())

@celery_app.task(name="send_bulk_notification")
def send_bulk_notification(task_id: int, user_ids: list[int], event_type: str, message: str):
    """Tarea para procesar envíos masivos con seguimiento de progreso."""
    
    async def _process():
        from app.models.notification import BulkNotificationTask
        async with async_session_maker() as db:
            result = await db.execute(select(BulkNotificationTask).where(BulkNotificationTask.id == task_id))
            task = result.scalar_one_or_none()
            if not task: return
            
            task.status = "running"
            await db.commit()

            for uid in user_ids:
                try:
                    # Enviar notificación (Delegamos al service)
                    success = await NotificationService.send_telegram_notification(uid, message)
                    if success:
                        task.sent_count += 1
                    else:
                        task.failed_count += 1
                    
                    # Pequeño delay para no saturar la API de Telegram (Rate Limiting básico)
                    await asyncio.sleep(0.05) # 20 msgs/seg máx.
                    
                    # Commit parcial cada 10 envíos para ver progreso real en dashboard
                    if task.sent_count % 10 == 0:
                        await db.commit()
                        
                except Exception as e:
                    logger.error(f"Error en envío masivo a usuario {uid}: {e}")
                    task.failed_count += 1
            
            task.status = "completed"
            await db.commit()

    asyncio.run(_process())
