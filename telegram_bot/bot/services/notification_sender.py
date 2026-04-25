"""
Envío directo de notificaciones vía Telegram Bot API.
Maneja rate-limiting, errores de bloqueo y formateo de mensajes.
"""
import logging
import asyncio
import httpx
from typing import List, Dict, Any
from bot.config import bot_config

logger = logging.getLogger(__name__)

class TelegramNotificationSender:
    """Envía notificaciones push directamente vía Bot API."""
    
    def __init__(self, bot_token: str = None):
        self.bot_token = bot_token or bot_config.TELEGRAM_BOT_TOKEN
        self.base_url = f"https://api.telegram.org/bot{self.bot_token}"
        self._client = httpx.AsyncClient(timeout=15.0)

    async def send_message(self, chat_id: int, text: str, parse_mode: str = "Markdown") -> bool:
        """Envía mensaje a un chat específico con lógica de reintento."""
        try:
            response = await self._client.post(
                f"{self.base_url}/sendMessage",
                json={
                    "chat_id": chat_id,
                    "text": text,
                    "parse_mode": parse_mode,
                }
            )
            response.raise_for_status()
            return response.json().get("ok", False)
        except httpx.HTTPStatusError as e:
            if e.response.status_code == 403:
                logger.warning(f"🚫 Usuario {chat_id} bloqueó el bot")
            elif e.response.status_code == 429:
                retry_after = int(e.response.headers.get("Retry-After", 5))
                logger.warning(f"⏳ Rate limit: esperando {retry_after}s")
                await asyncio.sleep(retry_after)
                return await self.send_message(chat_id, text, parse_mode)
            else:
                logger.error(f"❌ HTTP {e.response.status_code}: {e.response.text}")
            return False
        except Exception as e:
            logger.error(f"💥 Error enviando mensaje: {e}")
            return False

    async def aclose(self):
        await self._client.aclose()
