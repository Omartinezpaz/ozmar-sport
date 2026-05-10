import httpx
import asyncio
from typing import Optional, Dict, Any, List
from app.config import settings
import logging

from app.core.redis import redis_client
import time
import json
import hashlib

logger = logging.getLogger(__name__)

class RateLimiter:
    """Limita las peticiones por segundo para cumplir con los términos de la API."""
    def __init__(self, requests_per_second: float = 1.0):
        self.delay = 1.0 / requests_per_second
        self.last_request_time = 0.0
        self.lock = asyncio.Lock()

    async def wait(self):
        async with self.lock:
            now = time.time()
            elapsed = now - self.last_request_time
            if elapsed < self.delay:
                await asyncio.sleep(self.delay - elapsed)
            self.last_request_time = time.time()

class LiveScoreAPIError(Exception):
    """Excepción para errores de la API externa."""
    pass

class LiveScoreClient:
    """
    Cliente para live-score-api.com
    Sigue la especificación de livescore_api.md
    Implementa Rate Limiting y Redis Caching.
    """
    def __init__(self):
        self.base_url = settings.LIVESCORE_API_BASE_URL.rstrip("/")
        self.api_key = settings.LIVESCORE_API_KEY
        self.api_secret = settings.LIVESCORE_API_SECRET
        self.client = httpx.AsyncClient(timeout=30.0, http2=True)
        self.max_pages = 50  # Aumentado para ligas grandes
        self.rate_limiter = RateLimiter(requests_per_second=1.0)
        
        if not self.api_key or not self.api_secret:
            logger.warning("⚠️ LIVESCORE_API_KEY o SECRET no configurados.")

    async def _get_raw(self, endpoint: str, params: dict = None, cache_ttl: int = 0) -> Dict:
        """Realiza la petición con cache y rate limit."""
        url = f"{self.base_url}/{endpoint}"
        default_params = {
            'key': self.api_key,
            'secret': self.api_secret,
        }
        if params:
            default_params.update(params)
        
        # 1. Intentar obtener de Cache (Redis)
        cache_key = f"livescore:cache:{endpoint}:{hashlib.md5(json.dumps(default_params, sort_keys=True).encode()).hexdigest()}"
        if cache_ttl > 0 and redis_client:
            try:
                cached = await redis_client.get(cache_key)
                if cached:
                    return json.loads(cached)
            except Exception as e:
                logger.warning(f"Error leyendo cache de Redis: {e}")

        # 2. Rate Limit
        await self.rate_limiter.wait()

        # 3. Realizar petición
        try:
            response = await self.client.get(url, params=default_params)
            response.raise_for_status()
            data = response.json()

            # 4. Guardar en Cache si la petición fue exitosa
            if cache_ttl > 0 and redis_client and data.get("success"):
                try:
                    await redis_client.setex(cache_key, cache_ttl, json.dumps(data))
                except Exception as e:
                    logger.warning(f"Error escribiendo en cache de Redis: {e}")

            return data
        except Exception as e:
            logger.error(f"LiveScore API error [{endpoint}]: {e}")
            raise LiveScoreAPIError(str(e))

    async def _get_all(self, endpoint: str, data_key: str, params: dict = None, cache_ttl: int = 3600) -> List[Dict]:
        """Obtiene todos los registros paginados."""
        all_items = []
        current_params = params.copy() if params else {}
        page = 1
        
        while page <= self.max_pages:
            current_params['page'] = page
            # La paginación suele ser estática por un tiempo, así que podemos cachear las páginas individuales
            data = await self._get_raw(endpoint, current_params, cache_ttl=cache_ttl)
            
            if not data.get("success"):
                break
                
            inner_data = data.get("data", {})
            items = inner_data.get(data_key, [])
            if isinstance(items, list):
                all_items.extend(items)
            
            total_pages = inner_data.get("total_pages")
            next_page = inner_data.get("next_page")
            
            if total_pages:
                if page >= int(total_pages):
                    break
            elif not next_page:
                break
                
            page += 1
            
        return all_items

    async def _get(self, endpoint: str, params: dict = None, cache_ttl: int = 0) -> Any:
        """Wrapper simplificado que desempaqueta el campo 'data'."""
        data = await self._get_raw(endpoint, params, cache_ttl=cache_ttl)
        
        if not data.get("success"):
            error_msg = data.get("error", "Unknown API Error")
            logger.error(f"LiveScore API Logic Error [{endpoint}]: {error_msg}")
            raise LiveScoreAPIError(error_msg)
            
        return data.get("data")


    # --- ENDPOINTS (Sincronizados con live-score-api.md) ---
    async def get_competitions(self, country_id: int = None, federation_id: int = None) -> List[Dict]:
        """12. Lista de Competiciones soportadas (400+)."""
        params = {}
        if country_id: params['country_id'] = country_id
        if federation_id: params['federation_id'] = federation_id
        return await self._get_all("competitions/list.json", "competition", params)

    async def get_countries(self, federation_id: int = None) -> List[Dict]:
        """14. Lista de Países."""
        params = {}
        if federation_id: params['federation_id'] = federation_id
        data = await self._get("countries/list.json", params)
        if isinstance(data, dict) and "country" in data:
            return data["country"]
        return data if isinstance(data, list) else []

    async def get_live_scores(self, competition_id: str = None) -> List[Dict]:
        """1. Marcadores en Vivo (matches/live.json)."""
        params = {}
        if competition_id: params['competition_id'] = competition_id
        data = await self._get("matches/live.json", params)
        if isinstance(data, dict) and "match" in data:
            return data["match"]
        return data if isinstance(data, list) else []

    async def get_fixtures(self, date: str = None, competition_id: int = None) -> List[Dict]:
        """2. Calendario de Partidos (fixtures/list.json)."""
        params = {}
        if date: params['date'] = date
        if competition_id: params['competition_id'] = competition_id
        return await self._get_all("fixtures/list.json", "fixtures", params)

    async def get_history(self, from_date: str, to_date: str = None, competition_id: str = None) -> List[Dict]:
        """3. Historial de Partidos (matches/history.json)."""
        params = {'from': from_date, 'to': to_date or from_date}
        if competition_id: params['competition_id'] = competition_id
        return await self._get_all("matches/history.json", "match", params)

    async def get_match_events(self, match_id: int) -> List[Dict]:
        """4. Eventos del Partido (matches/events.json)."""
        data = await self._get("matches/events.json", {'id': match_id})
        if isinstance(data, dict) and "event" in data:
            return data["event"]
        return data if isinstance(data, list) else []

    async def get_match_stats(self, match_id: int) -> List[Dict]:
        """5. Estadísticas del Partido (statistics/matches.json)."""
        data = await self._get("statistics/matches.json", {'match_id': match_id})
        if isinstance(data, dict) and "stats" in data:
            return data["stats"]
        return data if isinstance(data, list) else []

    async def get_match_lineups(self, match_id: int) -> Dict:
        """6. Alineaciones del Partido (matches/lineups.json)."""
        return await self._get("matches/lineups.json", {'match_id': match_id})

    async def get_standings(self, competition_id: int, season_id: int = None, include_form: bool = True) -> List[Dict]:
        """7. Clasificación de Competición (competitions/standings.json)."""
        params = {'competition_id': competition_id}
        if season_id: params['season'] = season_id
        if include_form: params['include_form'] = 1
        return await self._get("competitions/standings.json", params)

    async def get_topscorers(self, competition_id: int) -> List[Dict]:
        """8. Máximos Goleadores (competitions/topscorers.json)."""
        data = await self._get("competitions/topscorers.json", {'competition_id': competition_id})
        if isinstance(data, dict) and "topscorers" in data:
            return data["topscorers"]
        return data if isinstance(data, list) else []

    async def get_h2h(self, team1_id: int, team2_id: int) -> Dict:
        """9. Head to Head (teams/head2head.json)."""
        return await self._get("teams/head2head.json", {
            'team1_id': team1_id,
            'team2_id': team2_id
        })

    async def get_teams(self, country_id: int = None, federation_id: int = None) -> List[Dict]:
        """10. Lista de Equipos (teams/listing.json)."""
        params = {}
        if country_id: params['country_id'] = country_id
        if federation_id: params['federation_id'] = federation_id
        return await self._get_all("teams/listing.json", "team", params)

    async def get_team_recent_matches(self, team_id: int, count: int = 10) -> List[Dict]:
        """11. Últimos Partidos por Equipo (teams/matches.json)."""
        data = await self._get("teams/matches.json", {
            'team_id': team_id,
            'number': count
        })
        if isinstance(data, dict) and "matches" in data:
            return data["matches"]
        return data if isinstance(data, list) else []

    async def aclose(self):
        await self.client.aclose()

