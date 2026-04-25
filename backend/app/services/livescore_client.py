import httpx
import asyncio
from typing import Optional, Dict, Any, List
from app.config import settings
import logging

logger = logging.getLogger(__name__)

class LiveScoreAPIError(Exception):
    """Excepción para errores de la API externa."""
    pass

class LiveScoreClient:
    """
    Cliente para live-score-api.com
    Sigue la especificación de livescore_api.md
    """
    def __init__(self):
        self.base_url = settings.LIVESCORE_API_BASE_URL.rstrip("/")
        self.api_key = settings.LIVESCORE_API_KEY
        self.api_secret = settings.LIVESCORE_API_SECRET
        self.client = httpx.AsyncClient(timeout=30.0, http2=True)
        
        if not self.api_key or not self.api_secret:
            logger.warning("⚠️ LIVESCORE_API_KEY o SECRET no configurados.")

    async def _get(self, endpoint: str, params: dict = None) -> Any:
        url = f"{self.base_url}/{endpoint}"
        default_params = {
            'key': self.api_key,
            'secret': self.api_secret,
        }
        if params:
            default_params.update(params)
        
        try:
            response = await self.client.get(url, params=default_params)
            response.raise_for_status()
            
            try:
                data = response.json()
            except Exception:
                logger.error(f"LiveScore invalid JSON response [{endpoint}]: {response.text[:200]}")
                raise LiveScoreAPIError("Invalid JSON from API")

            if isinstance(data, dict):
                if data.get("success") is False:
                    error_msg = data.get("error", "Unknown API Error")
                    logger.error(f"LiveScore API Logic Error [{endpoint}]: {error_msg}")
                    raise LiveScoreAPIError(error_msg)
                
                # Desempaquetar campo 'data' si existe (estándar de LiveScore)
                if "data" in data:
                    return data["data"]
                return data
            
            logger.error(f"LiveScore unexpected data type [{endpoint}]: {type(data)}")
            raise LiveScoreAPIError(f"Unexpected response type: {type(data)}")
            
        except httpx.HTTPStatusError as e:
            logger.error(f"LiveScore HTTP error [{endpoint}]: {e.response.status_code} - {e.response.text[:200]}")
            raise LiveScoreAPIError(f"HTTP {e.response.status_code}")
        except Exception as e:
            if not isinstance(e, LiveScoreAPIError):
                logger.error(f"LiveScore unexpected error [{endpoint}]: {e}")
            raise

    # --- ENDPOINTS ---
    async def get_competitions(self) -> List[Dict]:
        """Obtiene lista de ligas/competiciones."""
        data = await self._get("leagues/list.json")
        if isinstance(data, dict) and "league" in data:
            return data["league"]
        return data if isinstance(data, list) else []

    async def get_countries(self) -> List[Dict]:
        """Obtiene lista de países."""
        data = await self._get("countries/list.json")
        if isinstance(data, dict) and "country" in data:
            return data["country"]
        return data if isinstance(data, list) else []

    async def get_live_scores(self) -> List[Dict]:
        """Partidos en vivo (actualizados cada minuto)."""
        data = await self._get("scores/live.json")
        if isinstance(data, dict) and "match" in data:
            return data["match"]
        return data if isinstance(data, list) else []

    async def get_fixtures(self, date: str = None, competition_id: str = None) -> List[Dict]:
        """Mezcla de partidos programados."""
        params = {}
        if date: params['date'] = date
        if competition_id: params['competition_id'] = competition_id
        data = await self._get("fixtures/matches.json", params)
        if isinstance(data, dict) and "fixtures" in data:
            return data["fixtures"]
        return data if isinstance(data, list) else []

    async def get_teams(self, competition_id: str) -> List[Dict]:
        """Equipos de una liga específica."""
        data = await self._get("teams/list.json", {'competition_id': competition_id})
        if isinstance(data, dict) and "team" in data:
            return data["team"]
        return data if isinstance(data, list) else []

    async def get_standings(self, competition_id: str, season: str) -> List[Dict]:
        """Clasificación/Tabla de posiciones. Requiere competition_id y season (ej: '2023-2024' o '2024')."""
        data = await self._get("leagues/table.json", {'competition_id': competition_id, 'season': season})
        # La tabla suele venir en data['table'] o directa en data
        if isinstance(data, dict) and "table" in data:
            return data["table"]
        return data if isinstance(data, list) else []

    async def get_match_events(self, match_id: str) -> List[Dict]:
        """Eventos: Goles, Tarjetas, Cambios."""
        data = await self._get("scores/events.json", {'id': match_id})
        if isinstance(data, dict) and "event" in data:
            return data["event"]
        return data if isinstance(data, list) else []

    async def get_match_stats(self, match_id: str) -> Dict:
        """Estadísticas: Posesión, Tiros, etc."""
        return await self._get("scores/stats.json", {'id': match_id})

    async def get_match_lineups(self, match_id: str) -> Dict:
        """Alineaciones iniciales."""
        return await self._get("scores/lineups.json", {'id': match_id})

    async def aclose(self):
        await self.client.aclose()
