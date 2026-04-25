import logging
from typing import Dict, Optional, Literal
from sqlalchemy import select
from app.database import async_session_maker
from app.models.user import User
from app.models.notification import UserNotificationPref, PushSubscription, NotificationEvent
from app.bot.dispatcher import bot
import json

logger = logging.getLogger(__name__)

class NotificationService:
    @staticmethod
    async def send_telegram_notification(user_id: int, message: str):
        """Envía un mensaje de Telegram a un usuario específico."""
        async with async_session_maker() as db:
            result = await db.execute(select(User).where(User.id == user_id))
            user = result.scalar_one_or_none()
            
            if not user or not user.telegram_id:
                logger.warning(f"No se pudo enviar Telegram: Usuario {user_id} no vinculado.")
                return False
            
            try:
                await bot.send_message(
                    chat_id=user.telegram_id,
                    text=message,
                    parse_mode="Markdown"
                )
                
                # Registrar evento
                event = NotificationEvent(
                    user_id=user_id,
                    type="telegram_alert",
                    channel="telegram",
                    status="sent",
                    metadata_json={"message": message}
                )
                db.add(event)
                await db.commit()
                return True
            except Exception as e:
                logger.error(f"Error enviando mensaje de Telegram: {e}")
                return False

    @staticmethod
    async def send_push_notification(user_id: int, title: str, body: str, data: Optional[Dict] = None):
        """
        Envía una notificación push web. 
        Nota: Requiere llaves VAPID configuradas en el frontend y backend.
        """
        async with async_session_maker() as db:
            result = await db.execute(select(PushSubscription).where(PushSubscription.user_id == user_id))
            subs = result.scalars().all()
            
            if not subs:
                logger.info(f"Usuario {user_id} sin suscripciones Push activas.")
                return False

            # Por ahora simulamos el envío (Integrar pywebpush aquí en el futuro)
            logger.info(f"🔔 [MOCK PUSH] User {user_id}: {title} - {body}")
            
            # Registrar evento
            event = NotificationEvent(
                user_id=user_id,
                type="push_alert",
                channel="push",
                status="sent", # Simulado
                metadata_json={"title": title, "body": body, "data": data}
            )
            db.add(event)
            await db.commit()
            return True

    @staticmethod
    async def notify_pick_settled(user_id: int, match_name: str, result: str, pnl: float):
        """Notifica al usuario cuando se liquida uno de sus picks."""
        status_emoji = "✅" if result == "won" else "❌"
        msg = (
            f"{status_emoji} **Boleto Liquidado**\n\n"
            f"Partido: {match_name}\n"
            f"Resultado: {result.upper()}\n"
            f"P&L: {pnl:+.2f}u\n\n"
            f"📈 Revisa tu ROI actualizado en el Dashboard."
        )
        
        # Enviar por Telegram si está habilitado
        await NotificationService.send_telegram_notification(user_id, msg)
        
        # Enviar por Push
        await NotificationService.send_push_notification(
            user_id, 
            "Boleto Liquidado", 
            f"{match_name}: {result.upper()} ({pnl:+.2f}u)"
        )


    @staticmethod
    async def notify_quiniela_settled(user_id: int, quiniela_name: str, points: int, rank: int):
        """Notifica al usuario los resultados de una quiniela."""
        msg = (
            f"🏆 **Quiniela Finalizada**\n\n"
            f"Evento: {quiniela_name}\n"
            f"Puntos obtenidos: {points}\n"
            f"Posición final: #{rank}\n\n"
            f"¡Felicidades por participar! Consulta el Leaderboard completo en la web."
        )
        await NotificationService.send_telegram_notification(user_id, msg)

    @staticmethod
    async def notify_vip_prediction(match_name: str, pick: str, confidence: str):
        """Notificación masiva para predicciones de alta confianza."""
        msg = (
            f"🔥 **ALERTA DE PICK VIP** 🔥\n\n"
            f"Partido: {match_name}\n"
            f"Selección: {pick}\n"
            f"Confianza: {confidence.upper()}\n\n"
            f"🚀 Entra ahora para ver el análisis completo."
        )
        
        # Aquí se filtraría por usuarios con rol pro/elite y alertas activas
        # Por simplicidad, implementamos el dispatch en la tarea de Celery
        return msg

    @staticmethod
    async def publish_ingestion_alert(message: str, severity: str = "warning", source: str = "LiveScoreAPI"):
        """Publica una alerta técnica de ingesta en los logs y potencialmente en un canal de admin."""
        level = severity
        log_msg = f"📡 [INGESTIÓN - {level.upper()}] Source: {source} | {message}"
        if level.lower() == "error":
            logger.error(log_msg)
        else:
            logger.warning(log_msg)
        # En el futuro, enviar a Slack/Telegram Admin Channel
        return True
