"""Utilidades de control de tráfico para el Bot"""
import time
from functools import wraps
from telegram import Update
from telegram.ext import ContextTypes
from bot.services.api_client import BackendAPIClient
from bot.config import bot_config

def limit_bot_commands(endpoint: str, limit: int = 5):
    """
    Controla que los usuarios no saturen los comandos costosos.
    Consulta el estado Pro en el backend para decidir si aplica el límite.
    """
    def decorator(func):
        @wraps(func)
        async def wrapper(update: Update, context: ContextTypes.DEFAULT_TYPE, *args, **kwargs):
            telegram_id = update.effective_user.id
            
            client = BackendAPIClient(base_url=bot_config.API_BASE_URL)
            try:
                # 1. Consultar estado en el backend
                res = await client._client.get(f"/v1/users/telegram/{telegram_id}/status")
                status_data = res.json()
                
                # Pro users skip local rate limit
                if status_data.get("is_pro"):
                    return await func(update, context, *args, **kwargs)
                
                # 2. Verificar límite en Redis (compartido con el backend para consistencia)
                import redis.asyncio as aioredis
                r = await aioredis.from_url(bot_config.REDIS_URL)
                
                from datetime import datetime
                day = datetime.now().strftime("%Y%m%d")
                key = f"rl:bot:{endpoint}:{telegram_id}:{day}"
                
                count = await r.incr(key)
                if count == 1: await r.expire(key, 86400)
                
                if count > limit:
                    await update.message.reply_text(
                        f"⚠️ *Límite excedido*\n\n"
                        f"Has usado este comando {limit} veces hoy. Los usuarios gratuitos tienen este límite para proteger el servidor.\n\n"
                        f"🚀 *Sube a Pro* con `/subscribe` para uso ilimitado.",
                        parse_mode="Markdown"
                    )
                    return
                
                return await func(update, context, *args, **kwargs)
                
            except Exception as e:
                # En caso de error de red, permitimos el paso por seguridad (fail-open)
                return await func(update, context, *args, **kwargs)
            finally:
                await client.aclose()
        return wrapper
    return decorator
