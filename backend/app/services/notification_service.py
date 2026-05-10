import logging
from typing import Dict, Optional, Literal, List, Any
from sqlalchemy import select
from app.database import async_session_maker
from app.models.user import User
from app.models.notification import UserNotificationPref, PushSubscription, NotificationEvent
from app.bot.dispatcher import bot
from app.config import settings
import json
from datetime import datetime, timezone

logger = logging.getLogger(__name__)

class NotificationService:
    @staticmethod
    async def get_bot():
        """Retorna una instancia de Bot válida para el loop actual."""
        from app.bot.dispatcher import HAS_AIOGRAM, MockBot
        if not HAS_AIOGRAM or not settings.TELEGRAM_BOT_TOKEN or ":" not in settings.TELEGRAM_BOT_TOKEN:
            return MockBot()
        from aiogram import Bot
        return Bot(token=settings.TELEGRAM_BOT_TOKEN)

    @staticmethod
    async def send_telegram_notification(user_id: int, message: str):
        """Envía un mensaje de Telegram a un usuario específico."""
        async with async_session_maker() as db:
            result = await db.execute(select(User).where(User.id == user_id))
            user = result.scalar_one_or_none()
            
            if not user or not user.telegram_id:
                logger.warning(f"No se pudo enviar Telegram: Usuario {user_id} no vinculado.")
                return False
            
            bot = await NotificationService.get_bot()
            try:
                # Usar context manager si es un Bot real de aiogram
                if hasattr(bot, "__aenter__"):
                    async with bot as bot_session:
                        await bot_session.send_message(
                            chat_id=user.telegram_id,
                            text=message,
                            parse_mode="Markdown"
                        )
                else:
                    # Es un MockBot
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
            finally:
                # Asegurar cierre de sesión para evitar "Event loop is closed"
                if hasattr(bot, "session") and bot.session:
                    await bot.session.close()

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
    def should_notify_user(user: User, data: Dict[str, Any]) -> bool:
        """
        Determina si un usuario debe recibir una notificación basada en sus preferencias.
        data debe contener:
        - prob / model_prob: float (0-100)
        - competition_type: str ('league' or 'cup')
        - country_name: str (nombre del país para ligas)
        - league / competition / competition_name: str (nombre de la competición)
        - home_team_id / away_team_id: int (opcional, para favoritos)
        """
        prefs = user.telegram_prefs or {}
        
        # 1. Verificar si las alertas generales están activas
        if not prefs.get("alerts", True):
            return False
            
        # 2. ALERTA POR EQUIPO FAVORITO (Prioridad máxima)
        home_tid = data.get('home_team_id')
        away_tid = data.get('away_team_id')
        if user.favorite_team_id and user.favorite_team_id in [home_tid, away_tid]:
            return True

        # 3. Verificar eficiencia mínima (Porcentaje de efectividad)
        # Si es un gol o fin de partido, a veces queremos ignorar la eficiencia si es equipo favorito,
        # pero para el resto de usuarios, respetamos el umbral.
        min_eff = prefs.get("min_efficiency", 70)
        prob = data.get("prob") or data.get("model_prob") or 0
        
        # Si la probabilidad es 0 y no es un evento de tiempo real (gol/fin), rechazamos.
        # En eventos de tiempo real, prob puede ser la del pick original.
        if prob < min_eff and not data.get('is_goal') and not data.get('is_finished'):
            return False
            
        # 4. Obtener listas de interés del usuario
        selected_countries = prefs.get("countries", []) # Para LIGAS
        selected_cups = prefs.get("cups", [])           # Para COPAS
        selected_leagues = prefs.get("leagues", [])     # IDs de competiciones (IDs reales)
        
        # Si no ha seleccionado nada y no es equipo favorito, no recibe nada (Política de Strict Opt-in)
        if not selected_countries and not selected_cups and not selected_leagues:
            return False

        # 5. Filtrar por competición / País
        comp_id = data.get('competition_id')
        comp_type = data.get('competition_type', 'league')
        comp_name = data.get('competition_name') or data.get('league') or data.get('competition')
        country = data.get('country_name')

        if comp_type == 'cup':
            # Las copas se filtran por su NOMBRE
            if comp_name in selected_cups:
                return True
        else:
            # Las ligas se filtran por NOMBRE DEL PAÍS o ID de LIGA
            if country in selected_countries:
                return True
            # Check por ID real de liga
            if str(comp_id) in [str(lid) for lid in selected_leagues]:
                return True
                
        return False

    @staticmethod
    async def broadcast_to_pro_elite(data: Dict[str, Any], message_template: str):
        """
        Envía una notificación a todos los usuarios Pro/Elite que cumplan con los filtros.
        """
        async with async_session_maker() as db:
            from sqlalchemy import or_
            from app.models.notification import UserNotificationPref
            
            # Buscar usuarios Pro/Elite con Telegram activo y alertas de picks habilitadas
            stmt = (
                select(User)
                .join(UserNotificationPref, User.id == UserNotificationPref.user_id)
                .options(joinedload(User.notification_settings))
                .where(
                    or_(
                        User.subscription_tier.in_(['pro', 'elite']),
                        User.role.in_(['pro', 'elite', 'admin'])
                    )
                )
                .where(UserNotificationPref.telegram_enabled == True)
                .where(UserNotificationPref.pick_alerts == True)
                .where(User.telegram_id.is_not(None))
            )
            result = await db.execute(stmt)
            users = result.scalars().all()
            
            if not users:
                return 0
                
            sent_count = 0
            bot = await NotificationService.get_bot()
            try:
                # Usar context manager si es un Bot real
                if hasattr(bot, "__aenter__"):
                    async with bot as bot_session:
                        for user in users:
                            if NotificationService.should_notify_user(user, data):
                                try:
                                    await bot_session.send_message(
                                        chat_id=user.telegram_id,
                                        text=message_template,
                                        parse_mode="Markdown"
                                    )
                                    sent_count += 1
                                    
                                    # Registrar evento
                                    event = NotificationEvent(
                                        user_id=user.id,
                                        type="broadcast_alert",
                                        channel="telegram",
                                        status="sent",
                                        metadata_json={"match_id": data.get('match_id')}
                                    )
                                    db.add(event)
                                except Exception as e:
                                    logger.error(f"Error enviando broadcast a user {user.id}: {e}")
                else:
                    # MockBot
                    for user in users:
                        if NotificationService.should_notify_user(user, data):
                            sent_count += 1
            finally:
                if hasattr(bot, "session") and bot.session:
                    await bot.session.close()
            
            await db.commit()
            return sent_count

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
    async def send_daily_digest(digest_data: List[Dict[str, Any]]):
        """Envía un resumen diario de las mejores predicciones a los usuarios."""
        async with async_session_maker() as db:
            from app.models.notification import UserNotificationPref
            # 1. Buscar usuarios con Telegram vinculado y alertas de resumen activas
            stmt = (
                select(User)
                .join(UserNotificationPref, User.id == UserNotificationPref.user_id)
                .where(User.telegram_id.is_not(None))
                .where(UserNotificationPref.daily_digest == True)
            )
            result = await db.execute(stmt)
            users = result.scalars().all()
            
            if not users:
                return 0
                
            sent_count = 0
            bot = await NotificationService.get_bot()
            try:
                # Usar context manager si es un Bot real
                if hasattr(bot, "__aenter__"):
                    async with bot as bot_session:
                        for user in users:
                            # 1. Filtrar los picks permitidos para este usuario
                            user_picks = [p for p in digest_data if NotificationService.should_notify_user(user, p)]
                            
                            if not user_picks:
                                continue
                            
                            header = "📅 **RESUMEN DIARIO DE PICKS ÉLITE**\n\n"
                            body = ""
                            for item in user_picks[:5]:
                                body += f"⚽ {item['match']}\n"
                                body += f"🏆 {item['league']} | {item['pick']} ({item['prob']}%)\n"
                                body += f"🎯 Marcador probable: {item['score']}\n\n"
                            
                            footer = f"🚀 [Ver todos los picks en la web]({settings.FRONTEND_URL}/dashboard/picks)"
                            
                            await bot_session.send_message(
                                chat_id=user.telegram_id,
                                text=header + body + footer,
                                parse_mode="Markdown"
                            )
                            sent_count += 1
                else:
                    # MockBot
                    sent_count = len(users)
            finally:
                if hasattr(bot, "session") and bot.session:
                    await bot.session.close()
            
            return sent_count

    @staticmethod
    async def notify_vip_prediction(match_name: str, pick: str, confidence: str):
        """Genera el mensaje para una predicción VIP."""
        msg = (
            f"🔥 **ALERTA DE PICK VIP** 🔥\n\n"
            f"Partido: {match_name}\n"
            f"Selección: {pick}\n"
            f"Confianza: {confidence.upper()}\n\n"
            f"🚀 [Ver detalles en Ozmar Sport]({settings.FRONTEND_URL}/dashboard/picks)"
        )
        return msg

    @staticmethod
    async def send_value_bet_alert(bet: Dict[str, Any]):
        """Envía una alerta de apuesta de valor formateada profesionalmente."""
        # Formatear fecha si es datetime
        dt = bet.get('scheduled_at')
        date_str = dt.strftime("%d/%m %H:%M") if hasattr(dt, 'strftime') else str(dt)

        msg = (
            f"🚨 **ALERTA: VALUE BET DETECTADA** 🚨\n\n"
            f"⚽ **{bet.get('teams', 'N/A')}**\n"
            f"🌍 País: {bet.get('country_name', 'International')}\n"
            f"🏆 Competición: {bet.get('competition', 'N/A')}\n"
            f"📅 {date_str}\n\n"
            f"💎 **Pick:** {bet.get('pick', 'N/A')}\n"
            f"📊 **Cuota:** {bet.get('market_odds', 'N/A')}\n"
            f"🎯 **Probabilidad:** {bet.get('model_prob', 'N/A')}%\n"
            f"📈 **Valor (EV):** +{bet.get('ev', 'N/A')}%\n\n"
            f"🚀 [Ver análisis completo en Ozmar Sport]({settings.FRONTEND_URL}/dashboard/picks)"
        )
        
        return await NotificationService.broadcast_to_pro_elite(bet, msg)

    @staticmethod
    async def publish_ingestion_alert(message: str, severity: str = "warning", source: str = "LiveScoreAPI"):
        """Publica una alerta técnica de ingesta en los logs y vía Redis."""
        from app.core.redis import redis_client
        
        level = severity
        log_msg = f"📡 [INGESTIÓN - {level.upper()}] Source: {source} | {message}"
        if level.lower() == "error":
            logger.error(log_msg)
        else:
            logger.warning(log_msg)
            
        if redis_client:
            payload = {
                "type": "ingestion_alert",
                "data": {"message": message, "severity": severity, "source": source},
                "timestamp": datetime.now(timezone.utc).isoformat()
            }
            try:
                await redis_client.publish("notifications", json.dumps(payload))
            except Exception as e:
                logger.error(f"Error publicando alerta en Redis: {e}")
                
        return True

    @staticmethod
    async def publish_goal_event(event: Dict[str, Any]):
        """Publica un evento de gol en Redis para procesamiento en tiempo real."""
        from app.core.redis import redis_client
        if redis_client:
            payload = {
                "type": "goal",
                "data": event,
                "timestamp": datetime.now(timezone.utc).isoformat()
            }
            try:
                await redis_client.publish("notifications", json.dumps(payload))
                logger.info(f"⚽ Gol publicado en Redis: {event.get('match_id')}")
                return True
            except Exception as e:
                logger.error(f"Error publicando gol en Redis: {e}")
        return False

    @staticmethod
    async def broadcast_goal_alert(goal_data: Dict[str, Any]):
        """
        Envía una alerta de gol a los usuarios interesados en la competición.
        """
        async with async_session_maker() as db:
            from app.models.notification import UserNotificationPref
            from sqlalchemy.orm import joinedload
            
            # 1. Buscar usuarios con Telegram activo y alertas de goles habilitadas
            stmt = (
                select(User)
                .join(UserNotificationPref, User.id == UserNotificationPref.user_id)
                .options(joinedload(User.notification_settings))
                .where(UserNotificationPref.telegram_enabled == True)
                .where(UserNotificationPref.goal_alerts == True) # FILTRO CRUCIAL para reducir spam
                .where(User.telegram_id.is_not(None))
            )
            result = await db.execute(stmt)
            users = result.scalars().all()
            
            if not users:
                return 0
                
            sent_count = 0
            bot = await NotificationService.get_bot()
            
            match_name = goal_data.get('match_name', 'Partido')
            score = goal_data.get('score', '')
            minute = goal_data.get('minute', '')
            team = goal_data.get('team', '¡Gol!')
            
            msg = (
                f"⚽ **¡GOOOOOOOL!**\n\n"
                f"🏟️ {match_name}\n"
                f"🥅 Equipo: **{team}**\n"
                f"🕒 Minuto: {minute}'\n"
                f"📊 Marcador: `{score}`\n"
            )
            
            try:
                # Usar context manager si es un Bot real
                if hasattr(bot, "session"):
                    async with bot as bot_session:
                        for user in users:
                            # Aplicar filtros de preferencia (Liga/Copa + Eficiencia + Favorito)
                            data_for_filter = goal_data.copy()
                            data_for_filter['is_goal'] = True                            
                            if NotificationService.should_notify_user(user, data_for_filter):
                                try:
                                    await bot_session.send_message(
                                        chat_id=user.telegram_id,
                                        text=msg,
                                        parse_mode="Markdown"
                                    )
                                    sent_count += 1
                                except Exception as e:
                                    logger.error(f"Error enviando gol a user {user.id}: {e}")
                else:
                    # MockBot o similar
                    for user in users:
                        if NotificationService.should_notify_user(user, {"is_goal": True, **goal_data}):
                            sent_count += 1
            finally:
                if hasattr(bot, "session") and bot.session:
                    await bot.session.close()
            
            return sent_count

    @staticmethod
    async def broadcast_match_finished_alert(match_data: Dict[str, Any]):
        """
        Envía una alerta de fin de partido con el resultado final.
        """
        async with async_session_maker() as db:
            from app.models.notification import UserNotificationPref
            from sqlalchemy.orm import joinedload
            
            # Buscar usuarios con Telegram activo
            stmt = (
                select(User)
                .join(UserNotificationPref, User.id == UserNotificationPref.user_id)
                .options(joinedload(User.notification_settings))
                .where(UserNotificationPref.telegram_enabled == True)
                .where(User.telegram_id.is_not(None))
            )
            result = await db.execute(stmt)
            users = result.scalars().all()
            
            if not users:
                return 0
                
            match_name = match_data.get('match_name', 'Partido')
            score = match_data.get('score', '0-0')
            
            msg = (
                f"🏁 **PARTIDO FINALIZADO**\n\n"
                f"🏟️ {match_name}\n"
                f"📊 Resultado Final: `{score}`\n\n"
                f"📈 Revisa las estadísticas completas y el impacto en el Leaderboard en la web."
            )
            
            sent_count = 0
            bot = await NotificationService.get_bot()
            try:
                if hasattr(bot, "session"):
                    async with bot as bot_session:
                        for user in users:
                            data_for_filter = match_data.copy()
                            data_for_filter['is_finished'] = True
                            if NotificationService.should_notify_user(user, data_for_filter):
                                try:
                                    await bot_session.send_message(
                                        chat_id=user.telegram_id,
                                        text=msg,
                                        parse_mode="Markdown"
                                    )
                                    sent_count += 1
                                except Exception as e:
                                    logger.error(f"Error enviando fin de partido a user {user.id}: {e}")
                else:
                    for user in users:
                        if NotificationService.should_notify_user(user, {"is_finished": True, **match_data}):
                            sent_count += 1
            finally:
                if hasattr(bot, "session") and bot.session:
                    await bot.session.close()
                    
            return sent_count

    @staticmethod
    async def broadcast_match_preview(preview_data: Dict[str, Any]):
        """
        Envía una notificación de previsualización (2h antes) a los usuarios interesados.
        """
        async with async_session_maker() as db:
            from app.models.notification import UserNotificationPref
            from sqlalchemy.orm import joinedload
            
            # Buscar usuarios con Telegram activo y alertas de picks habilitadas
            stmt = (
                select(User)
                .join(UserNotificationPref, User.id == UserNotificationPref.user_id)
                .options(joinedload(User.notification_settings))
                .where(UserNotificationPref.telegram_enabled == True)
                .where(UserNotificationPref.pick_alerts == True)
                .where(User.telegram_id.is_not(None))
            )
            result = await db.execute(stmt)
            users = result.scalars().all()
            
            if not users:
                return 0
                
            match_name = preview_data.get('match', 'Partido')
            pick = preview_data.get('pick', 'N/A')
            prob = preview_data.get('prob', 0)
            odds = preview_data.get('odds', 'N/A')
            start_time = preview_data.get('start_time', '')
            
            msg = (
                f"⏰ **PREVIA: EL PARTIDO COMIENZA EN 2 HORAS**\n\n"
                f"⚽ **{match_name}**\n"
                f"🏆 {preview_data.get('league', 'Competición')}\n"
                f"🕒 Inicio: {start_time}\n\n"
                f"🎯 **Pick Sugerido:** {pick}\n"
                f"📊 **Probabilidad:** {prob}%\n"
                f"📈 **Cuota:** {odds}\n\n"
                f"🚀 [Analiza el partido en Ozmar Sport]({settings.FRONTEND_URL}/dashboard/picks)"
            )
            
            sent_count = 0
            bot = await NotificationService.get_bot()
            try:
                # Usar context manager si es un Bot real
                if hasattr(bot, "session"):
                    async with bot as bot_session:
                        for user in users:
                            if NotificationService.should_notify_user(user, preview_data):
                                try:
                                    await bot_session.send_message(
                                        chat_id=user.telegram_id,
                                        text=msg,
                                        parse_mode="Markdown"
                                    )
                                    sent_count += 1
                                except Exception as e:
                                    logger.error(f"Error enviando previa a user {user.id}: {e}")
                else:
                    # MockBot
                    for user in users:
                        if NotificationService.should_notify_user(user, preview_data):
                            sent_count += 1
            finally:
                if hasattr(bot, "session") and bot.session:
                    await bot.session.close()
                    
            return sent_count

async def start_notification_worker():
    """
    Worker que escucha el canal 'notifications' de Redis y despacha alertas.
    """
    from app.core.redis import get_redis_client
    import asyncio
    
    logger.info("🚀 Notification Worker iniciado. Escuchando Redis Pub/Sub...")
    
    redis = await get_redis_client()
    if not redis:
        logger.error("❌ No se pudo conectar a Redis. Saliendo...")
        return

    pubsub = redis.pubsub()
    await pubsub.subscribe("notifications")
    
    try:
        async for message in pubsub.listen():
            if message["type"] == "message":
                try:
                    data = json.loads(message["data"])
                    msg_type = data.get("type")
                    
                    if msg_type == "goal":
                        logger.info(f"🎯 Procesando gol en worker: {data['data']}")
                        await NotificationService.broadcast_goal_alert(data['data'])
                    elif msg_type == "match_finished":
                        logger.info(f"🏁 Procesando fin de partido en worker: {data['data']}")
                        await NotificationService.broadcast_match_finished_alert(data['data'])
                    elif msg_type == "ingestion_alert":
                        logger.warning(f"📡 Alerta de ingesta procesada en worker: {data['data']}")
                        
                except Exception as e:
                    logger.error(f"❌ Error procesando mensaje de Redis: {e}")
    except Exception as e:
        logger.error(f"❌ Error crítico en el loop del worker: {e}")
    finally:
        await pubsub.unsubscribe("notifications")
        logger.info("🛑 Notification Worker detenido.")
