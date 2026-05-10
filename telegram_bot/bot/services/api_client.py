"""Cliente HTTP asíncrono para consumir el backend FastAPI"""
import logging
from bot.config import bot_config
import httpx
from typing import Optional, List, Dict, Any

logger = logging.getLogger(__name__)

class BackendAPIClient:
    def __init__(self, base_url: str, token: Optional[str] = None):
        self.base_url = base_url.rstrip("/")
        self.token = token
        self._client = httpx.AsyncClient(
            base_url=self.base_url,
            headers={"Authorization": f"Bearer {token}"} if token else {},
            timeout=30.0
        )

    async def get_today_predictions(self) -> List[Dict]:
        """Obtiene predicciones de partidos del día"""
        try:
            response = await self._client.get("/v1/predictions/")
            response.raise_for_status()
            res_data = response.json()
            return res_data.get("data", [])
        except httpx.HTTPStatusError as e:
            logger.error(f"❌ Error HTTP {e.response.status_code}: {e.response.text}")
            return []
        except Exception as e:
            logger.error(f"💥 Error inesperado en predictions: {e}")
            return []

    async def get_today_matches(self) -> List[Dict]:
        """Obtiene los partidos de hoy (incluyendo sus predicciones si existen)"""
        try:
            response = await self._client.get("/v1/matches/today")
            response.raise_for_status()
            res_data = response.json()
            return res_data.get("data", [])
        except Exception as e:
            logger.error(f"❌ Error en get_today_matches: {e}")
            return []

    async def get_featured_predictions(self, limit: int = 3, min_confidence: float = 70.0) -> List[Dict]:
        """Obtiene las predicciones destacadas (Top Picks)"""
        try:
            params = {"limit": limit, "min_confidence": min_confidence}
            response = await self._client.get("/v1/predictions/featured", params=params)
            response.raise_for_status()
            res_data = response.json()
            return res_data.get("data", [])
        except Exception as e:
            logger.error(f"❌ Error en get_featured_predictions: {e}")
            return []

    async def create_link_token(self, telegram_id: int, username: str = None) -> Optional[str]:
        """Solicita un token de vinculación al backend"""
        try:
            payload = {"telegram_id": telegram_id, "username": username}
            response = await self._client.post("/v1/auth/telegram-link-token", json=payload)
            response.raise_for_status()
            res_data = response.json()
            return res_data.get("token")
        except Exception as e:
            logger.error(f"❌ Error en create_link_token: {e}")
            return None

    async def get_prediction_detail(self, match_id: int) -> Optional[Dict]:
        """Obtiene el análisis detallado de una predicción"""
        try:
            response = await self._client.get(f"/v1/predictions/{match_id}")
            response.raise_for_status()
            res_data = response.json()
            return res_data.get("data")
        except Exception as e:
            logger.error(f"❌ Error en get_prediction_detail: {e}")
            return None

    async def get_live_matches(self) -> List[Dict]:
        """Obtiene partidos en vivo con marcadores"""
        try:
            response = await self._client.get("/v1/matches/live")
            response.raise_for_status()
            res_data = response.json()
            return res_data.get("data", [])
        except Exception as e:
            logger.error(f"❌ Error en live matches: {e}")
            return []

    async def get_track_record_summary(self, telegram_id: int) -> Optional[Dict]:
        """Obtiene el resumen de rendimiento optimizado para el bot"""
        try:
            params = {"telegram_id": telegram_id}
            response = await self._client.get("/v1/stats/track-record/summary", params=params)
            response.raise_for_status()
            res_data = response.json()
            return res_data.get("data")
        except Exception as e:
            logger.error(f"❌ Error en get_track_record_summary: {e}")
            return None

    async def get_telegram_prefs(self, telegram_id: int) -> Optional[Dict]:
        """Obtiene las preferencias de notificación del usuario"""
        try:
            response = await self._client.get(f"/v1/notifications/telegram-prefs/{telegram_id}")
            response.raise_for_status()
            res_data = response.json()
            return res_data.get("data")
        except Exception as e:
            logger.error(f"❌ Error en get_telegram_prefs: {e}")
            return None

    async def update_telegram_prefs(self, telegram_id: int, prefs: Dict) -> bool:
        """Actualiza las preferencias de notificación del usuario"""
        try:
            response = await self._client.patch(f"/v1/notifications/telegram-prefs/{telegram_id}", json=prefs)
            response.raise_for_status()
            return True
        except Exception as e:
            logger.error(f"❌ Error en update_telegram_prefs: {e}")
            return False

    async def get_notification_catalog(self) -> Dict:
        """Obtiene el catálogo de países y copas disponibles"""
        try:
            response = await self._client.get("/v1/notifications/catalog")
            response.raise_for_status()
            res_data = response.json()
            return res_data.get("data", {"countries": [], "cups": []})
        except Exception as e:
            logger.error(f"❌ Error en get_notification_catalog: {e}")
            return {"countries": [], "cups": []}

    async def aclose(self):
        await self._client.aclose()

# Instancia global para ser usada en los handlers
api_client = BackendAPIClient(base_url=bot_config.API_BASE_URL)
