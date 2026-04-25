import asyncio
import logging
from app.workers.celery_app import celery_app
from app.services.email_service import (
    send_welcome_email,
    send_quiniela_reminder,
    send_pick_alert
)
from app.database import async_session_maker
from app.models.user import User

logger = logging.getLogger(__name__)

@celery_app.task(name="app.workers.email_tasks.send_welcome_task", bind=True, max_retries=3)
def send_welcome_task(self, email: str, name: str):
    """Tarea Celery para enviar email de bienvenida."""
    if not send_welcome_email(email, name):
        logger.warning(f"Retrying welcome email for {email}")
        raise self.retry(countdown=60)
    return True

@celery_app.task(name="app.workers.email_tasks.send_quiniela_reminders_task")
def send_quiniela_reminders_task(quiniela_id: int):
    """
    Busca usuarios segmentados que no han participado y les envía un recordatorio.
    """
    from app.services.segments import get_target_users_for_reminder
    
    async def _run():
        async with async_session_maker() as db:
            users = await get_target_users_for_reminder(db, quiniela_id)
            # Para propósitos de este task, asumimos metadatos de la quiniela
            # En producción esto vendría de una consulta a Quiniela
            quiniela_data = {
                "name": f"Jornada #{quiniela_id}",
                "prize_pool": "500 USD",
                "deadline": "Sábado 18:00"
            }
            
            for user in users:
                send_quiniela_reminder(user.email, user.first_name or user.username, quiniela_data)
                
    asyncio.run(_run())
    return True

@celery_app.task(name="app.workers.email_tasks.send_pick_alert_task")
def send_pick_alert_task(user_email: str, user_name: str, pick_data: dict):
    """Envía alerta de pick individual."""
    send_pick_alert(user_email, user_name, pick_data)
    return True

@celery_app.task(name="app.workers.email_tasks.send_receipt_task")
def send_receipt_task(email: str, name: str, amount: str, plan: str, date: str, link: str):
    """Tarea Celery para enviar recibo de pago."""
    from app.services.email_service import send_receipt_email
    send_receipt_email(email, name, amount, plan, date, link)
    return True
