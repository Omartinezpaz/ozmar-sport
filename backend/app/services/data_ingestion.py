"""
Servicio de Ingesta de Datos (ETL) para LiveScore API.
Transforma JSON crudo → Modelos SQLAlchemy → Upsert en PostgreSQL.
Diseñado para ser consumido por FastAPI (admin) y Celery Workers.
"""
import logging
from datetime import datetime, timezone
from typing import Dict, List, Optional, Any

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update
from sqlalchemy.orm import joinedload
from sqlalchemy.dialects.postgresql import insert as pg_insert

from app.models import Competition, Team, Match, CompetitionSeason, Player, MatchEvent, Standing, ApiSyncLog, Country, MatchStatistic, TopScorer
from app.services.livescore_client import LiveScoreClient
from app.services.notification_service import NotificationService
import time

logger = logging.getLogger(__name__)

class DataMapper:
    """Transforma respuestas de LiveScore API a formato de la DB."""
    
    @staticmethod
    def map_competition(raw: dict) -> dict:
        ext_id = str(raw.get('id', ''))
        name = raw.get('name', '')
        # Slug único combinando nombre e ID
        base_slug = name.lower().replace(" ", "-").replace("/", "-")
        return {
            'external_id': ext_id,
            'name': name,
            'slug': f"{base_slug}-{ext_id}",
            'type': raw.get('type', 'league'),
        }
    
    @staticmethod
    def map_country(raw: dict) -> dict:
        ext_id = str(raw.get('id', ''))
        return {
            'external_id': ext_id,
            'name': raw.get('name', ''),
            'flag_url': raw.get('image', ''),
        }
    
    @staticmethod
    def map_team(raw: dict) -> dict:
        return {
            'external_id': str(raw.get('id', '')),
            'name': raw.get('name', ''),
            'logo_url': raw.get('image', ''),
        }
    
    @staticmethod
    def map_match(raw: dict) -> dict:
        status_map = {
            'NOT STARTED': 'scheduled',
            'NOTSTARTED': 'scheduled',
            'IN PLAY': 'live',
            'INPROGRESS': 'live',
            'IN PLAY': 'live',
            'HALF TIME BREAK': 'half_time',
            'HALFTIME': 'half_time',
            'ADDED TIME': 'live',
            'FINISHED': 'finished',
            'POSTPONED': 'postponed',
            'CANCELLED': 'cancelled',
            'SUSPENDED': 'suspended',
            'ABANDONED': 'cancelled',
            'DELAYED': 'postponed',
            'AWARDED': 'finished',
            'INTERRUPTED': 'suspended',
            'TBA': 'scheduled',
            'FT': 'finished',
            'AET': 'finished',
            'AP': 'finished'
        }
        raw_status = str(raw.get('status', 'NOT STARTED')).upper().replace("_", " ").strip()
        mapped_status = status_map.get(raw_status, 'scheduled')

        # Fallback para 'time' como status (común en history)
        raw_time = raw.get('time', '00:00:00')
        if raw_time in ['FT', 'AET', 'AP']:
            mapped_status = 'finished'
        elif raw_time == 'HT':
            mapped_status = 'half_time'
        elif str(raw_time).isdigit():
            mapped_status = 'live'
        # En history, 'time' puede ser 'FT', y la hora real está en 'scheduled'
        raw_time = raw.get('time', '00:00:00')
        if raw_time in ['FT', 'HT', 'LIVE', 'CANC', 'POST', 'SUSP'] or ':' not in str(raw_time):
            raw_time = raw.get('scheduled', '00:00:00')
            
        # El score puede venir en múltiples formatos según el endpoint
        # 1. 'score': { 'home': X, 'away': Y }
        # 2. 'scores': { 'score': 'X - Y', 'ft_score': 'X - Y' ... }
        # 3. 'score': 'X - Y'
        # 4. 'homeScore': { 'current': X }, 'awayScore': { 'current': Y }
        
        raw_score = raw.get('score')
        raw_scores_dict = raw.get('scores', {})
        score_home = None
        score_away = None
        
        # Prioridad 1: Diccionario 'scores' (común en history)
        if isinstance(raw_scores_dict, dict):
            score_str = raw_scores_dict.get('score') or raw_scores_dict.get('ft_score')
            if score_str and isinstance(score_str, str) and ' - ' in score_str:
                try:
                    parts = score_str.split(' - ')
                    score_home = int(parts[0])
                    score_away = int(parts[1])
                except:
                    pass

        # Prioridad 2: Diccionario 'score'
        if score_home is None and isinstance(raw_score, dict):
            score_home = raw_score.get('home')
            score_away = raw_score.get('away')
            
        # Prioridad 3: String 'score'
        if score_home is None and isinstance(raw_score, str) and ' - ' in raw_score:
            try:
                parts = raw_score.split(' - ')
                score_home = int(parts[0])
                score_away = int(parts[1])
            except: pass
            
        # Prioridad 4: Fallback para homeScore/awayScore
        if score_home is None:
            home_score_obj = raw.get('homeScore')
            if isinstance(home_score_obj, dict):
                score_home = home_score_obj.get('current')
            elif home_score_obj is not None:
                score_home = home_score_obj
                
        if score_away is None:
            away_score_obj = raw.get('awayScore')
            if isinstance(away_score_obj, dict):
                score_away = away_score_obj.get('current')
            elif away_score_obj is not None:
                score_away = away_score_obj

        return {
            'external_id': str(raw.get('id', '')),
            'scheduled_at': raw.get('date', '') + ' ' + str(raw_time),
            'status': mapped_status,
            'minute': raw.get('minute'),
            'score_home': score_home,
            'score_away': score_away,
            'raw_data': raw,
        }


class DataIngestionService:
    """Orquestador de ingesta de datos deportivos."""

    def __init__(self, db: AsyncSession, api_client: LiveScoreClient):
        self.db = db
        self.api = api_client
        self.stats = {"created": 0, "updated": 0, "skipped": 0, "errors": 0, "missing_competition": 0}
        self.notifier = NotificationService()
        self.start_time = time.time()

    async def _log_sync(self, task_name: str, status: str = "success", error: str = None):
        """Registra el resultado de la sincronización en la DB."""
        duration = time.time() - self.start_time
        log = ApiSyncLog(
            task_name=task_name,
            status=status,
            duration_sec=duration,
            rows_affected=self.stats["created"] + self.stats["updated"],
            error_message=error
        )
        self.db.add(log)
        await self.db.commit()

    # ==========================================
    # HELPER: RESOLUCIÓN DE FKs POR external_id
    # ==========================================
    async def _get_model_id_by_external(self, model_cls, external_id: str, create_placeholder: bool = True, name_fallback: str = None) -> Optional[int]:
        """Busca o crea un placeholder para resolver FKs antes del upsert principal."""
        if not external_id or str(external_id).lower() in ["none", "null", "", "0"]:
            # Intento de rescate por nombre si es una Competición
            if model_cls == Competition and name_fallback:
                stmt_name = select(Competition.id).where(Competition.name == name_fallback)
                res_name = await self.db.execute(stmt_name)
                record_id = res_name.scalar_one_or_none()
                if record_id:
                    return record_id
            
            if not create_placeholder: return None
            external_id = "UNKNOWN"
        
        stmt = select(model_cls.id).where(model_cls.external_id == external_id)
        result = await self.db.execute(stmt)
        record_id = result.scalar_one_or_none()
        
        # Segundo intento de rescate por nombre si el ID externo no coincide
        if record_id is None and model_cls == Competition and name_fallback:
            stmt_name = select(Competition.id).where(Competition.name == name_fallback)
            res_name = await self.db.execute(stmt_name)
            record_id = res_name.scalar_one_or_none()
            if record_id:
                # Actualizar el external_id si lo encontramos por nombre
                await self.db.execute(
                    update(Competition).where(Competition.id == record_id).values(external_id=external_id)
                )
                return record_id

        if record_id is None:
            logger.warning(f"⚠️ {model_cls.__name__} external_id={external_id} no existe. Creando placeholder...")
            # Valores por defecto para evitar NOT NULL constraints
            name = name_fallback or f"Unknown_{model_cls.__name__}_{external_id}"
            defaults = {"external_id": external_id, "name": name}
            if hasattr(model_cls, "type"): defaults["type"] = "league"
            if hasattr(model_cls, "slug"): 
                base_slug = str(name).lower().replace(" ", "-").replace("/", "-")
                defaults["slug"] = f"{base_slug}-{external_id}"
            
            placeholder = model_cls(**defaults)
            self.db.add(placeholder)
            await self.db.flush()
            record_id = placeholder.id
            
        return record_id

    async def _try_sync_missing_competition(self, external_id: str) -> Optional[int]:
        """Intenta sincronizar una competición específica desde la lista completa de la API."""
        try:
            logger.info(f"🔄 Intentando sync automático para competición {external_id}...")
            raw_comps = await self.api.get_competitions()
            target = next((c for c in raw_comps if str(c.get('id')) == external_id), None)
            
            if target:
                await self._upsert_competition(target)
                # Volver a buscar el ID
                stmt = select(Competition.id).where(Competition.external_id == external_id)
                res = await self.db.execute(stmt)
                return res.scalar_one_or_none()
            
            logger.warning(f"❌ La competición {external_id} no se encontró en la lista maestra de la API.")
        except Exception as e:
            logger.error(f"❌ Error en sync automático de competición {external_id}: {e}")
        
        return None

    # ==========================================
    # UPSERTS INDIVIDUALES
    # ==========================================
    async def _upsert_competition(self, data: Dict[str, Any]) -> None:
        mapped = DataMapper.map_competition(data)
        external_id = mapped["external_id"]
        if not external_id: return

        stmt = pg_insert(Competition).values(**mapped, is_active=True)
        stmt = stmt.on_conflict_do_update(
            index_elements=["external_id"],
            set_={
                "name": stmt.excluded.name,
                "slug": stmt.excluded.slug,
                "logo_url": stmt.excluded.logo_url
            }
        )
        result = await self.db.execute(stmt)
        self.stats["updated"] += 1

    async def _upsert_country(self, data: Dict[str, Any]) -> None:
        mapped = DataMapper.map_country(data)
        external_id = mapped["external_id"]
        if not external_id: return

        stmt = pg_insert(Country).values(**mapped)
        stmt = stmt.on_conflict_do_update(
            index_elements=["external_id"],
            set_={
                "name": stmt.excluded.name,
                "flag_url": stmt.excluded.flag_url
            }
        )
        result = await self.db.execute(stmt)
        self.stats["updated"] += 1

    async def _ensure_team(self, data: Dict[str, Any]) -> int:
        mapped = DataMapper.map_team(data)
        external_id = mapped["external_id"]
        if not external_id: return None

        stmt = pg_insert(Team).values(**mapped)
        stmt = stmt.on_conflict_do_update(
            index_elements=["external_id"],
            set_={
                "name": stmt.excluded.name,
                "logo_url": stmt.excluded.logo_url
            }
        )
        await self.db.execute(stmt)
        # Obtenemos el ID real
        stmt_sel = select(Team.id).where(Team.external_id == external_id)
        res_sel = await self.db.execute(stmt_sel)
        return res_sel.scalar_one()

    async def _upsert_match(self, data: Dict[str, Any]) -> None:
        mapped = DataMapper.map_match(data)
        external_id = mapped["external_id"]
        if not external_id: return

        # Resolver FKs (Dinámico) - LiveScore puede enviar 'league' o 'competition' en diferentes formatos
        league_data = data.get("league") or data.get("competition") or {}
        
        # Intentar obtener ID de varias fuentes (root o anidado)
        ext_comp_id = str(data.get("competition_id") or league_data.get("id") or "").strip()
        
        # Intentar obtener nombre de varias fuentes
        raw_comp_name = data.get("competition_name") or league_data.get("name") or data.get("league_name") or data.get("competition", {}).get("name")
        
        # Intentar resolver ID real o crear placeholder con nombre real si está disponible
        comp_id = await self._get_model_id_by_external(Competition, ext_comp_id, name_fallback=raw_comp_name)
        
        # Si ext_comp_id NO es UNKNOWN pero no encontramos registro real, intentar sync
        if ext_comp_id and ext_comp_id != "UNKNOWN":
            stmt_check = select(Competition.name).where(Competition.id == comp_id)
            res_check = await self.db.execute(stmt_check)
            comp_name_in_db = res_check.scalar_one_or_none()
            
            if comp_name_in_db and "Unknown" in comp_name_in_db:
                # Es un placeholder, intentar sync real
                new_comp_id = await self._try_sync_missing_competition(ext_comp_id)
                if new_comp_id:
                    comp_id = new_comp_id
        
        if not ext_comp_id or ext_comp_id == "UNKNOWN":
            logger.warning(f"⚠️ Partido {external_id} ({raw_comp_name}): competition_id vacío. Usando placeholder UNKNOWN.")
            self.stats["missing_competition"] += 1
        
        # En lugar de solo el ID, aseguramos que el equipo completo existe
        # LiveScore a veces envía datos planos (home_id, home_name) en lugar de objetos
        home_data = data.get("home") if isinstance(data.get("home"), dict) else {
            "id": data.get("home_id"), "name": data.get("home_name")
        }
        away_data = data.get("away") if isinstance(data.get("away"), dict) else {
            "id": data.get("away_id"), "name": data.get("away_name")
        }

        home_id = await self._ensure_team(home_data)
        away_id = await self._ensure_team(away_data)

        if not home_id or not away_id:
            logger.warning(f"⚠️ Partido {external_id} omitido por falta de IDs de equipo.")
            return

        # Parsear fecha según Mapper
        try:
            scheduled = datetime.fromisoformat(mapped["scheduled_at"].replace("Z", "+00:00"))
        except:
            scheduled = datetime.now(timezone.utc)

        # --- DETECCIÓN DE CAMBIO A FINALIZADO (ELO) ---
        stmt_curr = select(Match.status).where(Match.external_id == external_id)
        old_status_res = await self.db.execute(stmt_curr)
        old_status = old_status_res.scalar_one_or_none()
        
        new_status = mapped["status"]
        new_score_home = mapped["score_home"]
        new_score_away = mapped["score_away"]

        # --- DETECCIÓN DE GOLES (Solo para partidos en vivo) ---
        if new_status == "live":
            # Re-cargar partido previo con relaciones para comparar marcador y obtener metadatos
            stmt_prev = select(Match).where(Match.external_id == external_id).options(
                joinedload(Match.home_team),
                joinedload(Match.away_team),
                joinedload(Match.competition).joinedload(Competition.country),
                joinedload(Match.prediction) # CARGAR PREDICCIÓN PARA FILTRO DE EFECTIVIDAD
            )
            res_prev = await self.db.execute(stmt_prev)
            old_match = res_prev.scalar_one_or_none()
            
            # Si el marcador cambió, disparamos alerta de gol
            if old_match and (old_match.score_home != new_score_home or old_match.score_away != new_score_away):
                # Identificar equipo que anotó
                scoring_team = "¡Gol!"
                if old_match.score_home != new_score_home:
                    scoring_team = old_match.home_team.name
                elif old_match.score_away != new_score_away:
                    scoring_team = old_match.away_team.name

                # Obtener probabilidad del modelo si existe
                model_prob = 0
                if old_match.prediction:
                    # Usamos confidence_score (0-1) escalado a 0-100
                    model_prob = old_match.prediction.confidence_score * 100

                event = {
                    "match_id": external_id,
                    "match_name": f"{old_match.home_team.name} vs {old_match.away_team.name}",
                    "score_home": new_score_home,
                    "score_away": new_score_away,
                    "score": f"{new_score_home} - {new_score_away}",
                    "minute": mapped.get("minute") or old_match.minute or "??",
                    "team": scoring_team,
                    "competition_name": old_match.competition.name,
                    "competition_id": old_match.competition_id,
                    "competition_type": old_match.competition.type,
                    "country_name": old_match.competition.country.name if old_match.competition.country else "International",
                    "prob": model_prob, # PASAR PROBABILIDAD REAL
                    "home_team_id": old_match.home_team_id,
                    "away_team_id": old_match.away_team_id
                }
                await self.notifier.publish_goal_event(event)

        stmt = pg_insert(Match).values(
            external_id=external_id,
            competition_id=comp_id,
            home_team_id=home_id,
            away_team_id=away_id,
            scheduled_at=scheduled,
            status=new_status,
            score_home=new_score_home,
            score_away=new_score_away,
            minute=data.get("time", {}).get("minute") if isinstance(data.get("time"), dict) else None,
            venue=data.get("venue"),
            raw_competition_name=raw_comp_name,
            raw_data=data,
            last_synced_at=datetime.now(timezone.utc)
        )
        stmt = stmt.on_conflict_do_update(
            index_elements=["external_id"],
            set_={
                "status": stmt.excluded.status,
                "score_home": stmt.excluded.score_home,
                "score_away": stmt.excluded.score_away,
                "scheduled_at": stmt.excluded.scheduled_at,
                "minute": stmt.excluded.minute,
                "venue": stmt.excluded.venue,
                "raw_data": stmt.excluded.raw_data,
                "updated_at": datetime.now(timezone.utc),
                "last_synced_at": datetime.now(timezone.utc)
            }
        )
        stmt = stmt.returning(Match)
        result = await self.db.execute(stmt)
        m_obj = result.scalar_one()
        match_id = m_obj.id
        
        # SI EL PARTIDO ACABA DE FINALIZAR -> ACTUALIZAR ELO Y LIQUIDAR
        if new_status == "finished" and old_status != "finished":
            logger.info(f"🏆 Partido {external_id} finalizado. Actualizando ratings ELO y liquidando...")
            from app.services.elo_service import EloService
            
            # 1. ELO (Sync)
            await EloService.update_elo_after_match(self.db, m_obj)
            
            # 2. Settlement (Async via Celery if available, otherwise skip for manual sync)
            try:
                from app.workers.settlement_tasks import post_match_settlement
                post_match_settlement.delay(match_id)
            except Exception as e:
                logger.warning(f"⚠️ No se pudo encolar settlement para {match_id} (Redis offline): {e}")

        self.stats["updated"] += 1
        return match_id

    async def _upsert_standing(self, league_id: int, data: Dict[str, Any]) -> None:
        team_id = await self._get_model_id_by_external(Team, str(data.get("team", {}).get("id", "")))
        if not team_id: return
        
        stmt = pg_insert(Standing).values(
            league_id=league_id,
            team_id=team_id,
            rank=data.get("rank"),
            points=data.get("points"),
            played=data.get("all", {}).get("played"),
            win=data.get("all", {}).get("win"),
            draw=data.get("all", {}).get("draw"),
            lose=data.get("all", {}).get("lose"),
            goals_for=data.get("all", {}).get("goals", {}).get("for"),
            goals_against=data.get("all", {}).get("goals", {}).get("against"),
            form=data.get("form")
        )
        stmt = stmt.on_conflict_do_update(
            index_elements=["league_id", "team_id"],
            set_={
                "rank": stmt.excluded.rank,
                "points": stmt.excluded.points,
                "played": stmt.excluded.played,
                "win": stmt.excluded.win,
                "draw": stmt.excluded.draw,
                "lose": stmt.excluded.lose,
                "goals_for": stmt.excluded.goals_for,
                "goals_against": stmt.excluded.goals_against,
                "form": stmt.excluded.form,
                "update_log": datetime.now(timezone.utc)
            }
        )
        await self.db.execute(stmt)
        
    async def _upsert_match_statistic(self, match_id: int, team_id: int, data: Dict[str, Any]) -> None:
        """Inserta o actualiza una estadística de partido para un equipo."""
        # Mapeo de categorías comunes de LiveScore a nuestro modelo
        category = str(data.get("category", "")).lower()
        value = str(data.get("value", "0"))
        
        # Extraer valores numéricos si es posible para los 'shortcuts' de analítica
        possession = None
        shots_total = None
        shots_on_goal = None
        xg = None
        
        if "possession" in category:
            try: possession = int(value.replace("%", ""))
            except: pass
        elif "shots" in category and "total" in category:
            try: shots_total = int(value)
            except: pass
        elif "shots" in category and "on target" in category:
            try: shots_on_goal = int(value)
            except: pass
            
        stmt = pg_insert(MatchStatistic).values(
            match_id=match_id,
            team_id=team_id,
            category=category,
            value=value,
            possession_percent=possession,
            shots_total=shots_total,
            shots_on_goal=shots_on_goal,
            expected_goals=xg # La API de LiveScore a veces no provee xG directo, se calculará vía XGService
        )
        # Conflicto por match + team + category
        stmt = stmt.on_conflict_do_update(
            index_elements=["match_id", "team_id", "category"],
            set_={
                "value": stmt.excluded.value,
                "possession_percent": stmt.excluded.possession_percent,
                "shots_total": stmt.excluded.shots_total,
                "shots_on_goal": stmt.excluded.shots_on_goal,
                "updated_at": datetime.now(timezone.utc)
            }
        )
        await self.db.execute(stmt)

    async def _ensure_player(self, data: Dict[str, Any]) -> int:
        """Asegura que un jugador existe en la DB."""
        # Soporta tanto formato plano como anidado (scorers API)
        player_info = data.get("player")
        if isinstance(player_info, dict):
            ext_id = str(player_info.get("id", ""))
            name = player_info.get("name")
            photo = player_info.get("photo")
        else:
            ext_id = str(data.get("id") or data.get("player_id", ""))
            name = data.get("name") or data.get("player_name")
            photo = data.get("photo")

        if not ext_id or ext_id == "0":
            # logger.warning(f"⚠️ No external ID found for player data: {data}")
            return None
        
        if not name: name = f"Player_{ext_id}"
        
        stmt = pg_insert(Player).values(
            external_id=ext_id,
            name=name,
            photo_url=photo,
            is_active=True
        )
        stmt = stmt.on_conflict_do_update(
            index_elements=["external_id"],
            set_={
                "name": stmt.excluded.name,
                "photo_url": stmt.excluded.photo_url
            }
        )
        await self.db.execute(stmt)
        
        # Obtener ID real
        stmt_sel = select(Player.id).where(Player.external_id == ext_id)
        res_sel = await self.db.execute(stmt_sel)
        return res_sel.scalar_one()

    async def _upsert_top_scorer(self, competition_id: int, data: Dict[str, Any]) -> None:
        """Inserta o actualiza un registro en la tabla de goleadores."""
        player_id = await self._ensure_player(data)
        if not player_id: 
            # logger.warning(f"DEBUG: No player_id for {data.get('name') or data.get('player', {}).get('name')}")
            return
        
        # logger.info(f"DEBUG: Upserting scorer {player_id} (goals: {data.get('goals')}) for competition {competition_id}")
        stmt = pg_insert(TopScorer).values(
            competition_id=competition_id,
            player_id=player_id,
            goals=int(data.get("goals", 0)),
            assists=int(data.get("assists", 0)) if data.get("assists") else 0,
            played=int(data.get("played", 0)) if data.get("played") else 0
        )
        # NOTA: index_elements=["competition_id", "player_id"] requiere un índice único en la DB
        stmt = stmt.on_conflict_do_update(
            index_elements=["competition_id", "player_id"],
            set_={
                "goals": stmt.excluded.goals,
                "assists": stmt.excluded.assists,
                "played": stmt.excluded.played
            }
        )
        await self.db.execute(stmt)

    # ==========================================
    # SINCRONIZACIÓN ORQUESTADA
    # ==========================================
    async def sync_fixtures(self, date: Optional[str] = None) -> Dict[str, Any]:
        """Sincroniza competiciones y partidos del día de forma eficiente."""
        logger.info("🚀 Iniciando sincronización rápida de fixtures...")
        processed_ids = []
        
        try:
            # 1. Sincronizar Competiciones masivamente
            raw_comps = await self.api.get_competitions()
            logger.info(f"📍 Sincronizando {len(raw_comps)} competiciones...")
            for c in raw_comps:
                await self._upsert_competition(c)
            await self.db.commit()
            
            # 2. Sincronizar Partidos (Inteligente: History vs Fixtures)
            target_date_str = date or datetime.now().strftime("%Y-%m-%d")
            try:
                target_dt = datetime.strptime(target_date_str, "%Y-%m-%d").date()
                today_dt = datetime.now().date()
                
                if target_dt < today_dt:
                    logger.info(f"📜 Fecha pasada detectada ({target_date_str}). Usando endpoint de HISTORIA...")
                    raw_matches = await self.api.get_history(from_date=target_date_str)
                elif target_dt == today_dt:
                    logger.info(f"📅 Fecha de HOY detectada. Sincronizando Resultados (History) + Programados (Fixtures)...")
                    history = await self.api.get_history(from_date=target_date_str)
                    fixtures = await self.api.get_fixtures(date=target_date_str)
                    # Combinar por ID para evitar duplicados, priorizando history si hay solape
                    matches_map = {str(m.get('id')): m for m in fixtures}
                    for m in history:
                        matches_map[str(m.get('id'))] = m
                    raw_matches = list(matches_map.values())
                else:
                    logger.info(f"🔮 Fecha futura detectada ({target_date_str}). Usando endpoint de FIXTURES...")
                    raw_matches = await self.api.get_fixtures(date=target_date_str)
            except Exception as e:
                logger.error(f"⚠️ Error determinando endpoint para {date}: {e}. Usando fallback fixtures.")
                raw_matches = await self.api.get_fixtures(date=date)

            logger.info(f"⚽ Procesando {len(raw_matches)} partidos para la fecha {target_date_str}...")
            
            for m in raw_matches:
                try:
                    m_id = await self._upsert_match(m)
                    if m_id:
                        processed_ids.append(m_id)
                except Exception as m_err:
                    logger.error(f"⚠️ Error procesando partido {m.get('id')}: {m_err}")
            
            await self.db.commit()
            logger.info(f"✅ Sync completado: {self.stats}")
            if self.stats["missing_competition"] > 0:
                await self.notifier.publish_ingestion_alert(
                    f"{self.stats['missing_competition']} partidos asignados a UNKNOWN por falta de competition_id",
                    severity="warning"
                )
            await self._log_sync("sync_fixtures")
            
        except Exception as e:
            logger.error(f"💥 Error crítico en flujo de ingestión: {e}")
            self.stats["errors"] += 1
            await self._log_sync("sync_fixtures", status="failed", error=str(e))
            
        return {**self.stats, "match_ids": processed_ids}

    async def sync_live_scores(self) -> Dict[str, int]:
        """Actualiza marcadores en vivo (sin recrear competiciones/teams)."""
        logger.info("⚡ Actualizando marcadores en vivo...")
        try:
            raw_matches = await self.api.get_live_scores()
            for m in raw_matches:
                await self._upsert_match(m)
            await self.db.flush()
            logger.info(f"✅ Live sync completado: {self.stats}")
            if self.stats["missing_competition"] > 5:
                await self.notifier.publish_ingestion_alert(
                    f"Alta tasa de inconsistencia en Live: {self.stats['missing_competition']} Unknown comps",
                    severity="critical"
                )
            await self._log_sync("sync_live_scores")
        except Exception as e:
            logger.error(f"💥 Error en live sync: {e}")
            await self._log_sync("sync_live_scores", status="failed", error=str(e))
            self.stats["errors"] += 1
        return self.stats

    async def sync_odds(self, match_id: int) -> bool:
        """Sincroniza las cuotas de un partido específico."""
        try:
            # 1. Obtener external_id del partido
            stmt = select(Match.external_id).where(Match.id == match_id)
            res = await self.db.execute(stmt)
            ext_id = res.scalar_one_or_none()
            if not ext_id: return False

            # 2. Consultar API
            raw_odds = await self.api.get_odds(ext_id)
            
            # Buscar cuotas 1X2 (main)
            main_odds = None
            if isinstance(raw_odds, dict):
                main_odds = raw_odds.get("1x2") or raw_odds.get("prematch", {}).get("1x2")
            
            if not main_odds:
                logger.warning(f"⚠️ No se encontraron cuotas 1X2 para partido {match_id}")
                return False

            # 3. Guardar en MatchOdds
            from app.models.odds import MatchOdds
            stmt_odds = pg_insert(MatchOdds).values(
                match_id=match_id,
                home_odds=float(main_odds.get("1", 0)),
                draw_odds=float(main_odds.get("X", 0)),
                away_odds=float(main_odds.get("2", 0)),
                last_updated=datetime.now(timezone.utc),
                is_active=True
            )
            # En caso de conflicto por match_id + provider (si lo tuviéramos), actualizamos
            # Por ahora MatchOdds no tiene constraint unique en match_id, así que insertamos nuevo y desactivamos viejos
            await self.db.execute(update(MatchOdds).where(MatchOdds.match_id == match_id).values(is_active=False))
            await self.db.execute(stmt_odds)
            await self.db.commit()
            return True
        except Exception as e:
            logger.error(f"❌ Error sincronizando odds para match {match_id}: {e}")
            return False

    async def sync_standings(self, league_external_id: int) -> Dict[str, int]:
        """Sincroniza la tabla de posiciones de una liga específica resolviendo su temporada actual."""
        ext_id_str = str(league_external_id)
        logger.info(f"📊 Sincronizando clasificación para liga {ext_id_str}...")
        try:
            # 1. Buscar la competición
            comp_stmt = select(Competition.id).where(Competition.external_id == ext_id_str)
            comp_res = await self.db.execute(comp_stmt)
            comp_id = comp_res.scalar_one_or_none()
            
            if not comp_id:
                # Si no existe, crear placeholder y usar año actual como fallback
                comp_id = await self._get_model_id_by_external(Competition, ext_id_str)
                season_year = str(datetime.now().year)
            else:
                # Buscar temporada marcada como corriente
                season_stmt = select(CompetitionSeason.year).where(
                    CompetitionSeason.competition_id == comp_id,
                    CompetitionSeason.is_current == True
                ).order_by(CompetitionSeason.year.desc()).limit(1)
                
                season_res = await self.db.execute(season_stmt)
                season_year_val = season_res.scalar_one_or_none()
                season_year = str(season_year_val) if season_year_val else str(datetime.now().year)

            logger.info(f"🔍 Usando temporada {season_year} para liga {ext_id_str}")
            
            # 2. Consultar API
            raw_standings = await self.api.get_standings(ext_id_str, season_year)
            for s in raw_standings:
                await self._upsert_standing(comp_id, s)
            
            await self.db.flush()
            await self._log_sync(f"sync_standings_{ext_id_str}")
        except Exception as e:
            logger.error(f"💥 Error en sync_standings ({ext_id_str}): {e}")
            await self._log_sync(f"sync_standings_{ext_id_str}", status="failed", error=str(e))
        return self.stats

    async def sync_countries_and_competitions(self) -> Dict[str, int]:
        """Sincroniza el catálogo maestro de Países y Ligas."""
        logger.info("🌍 Sincronizando catálogo maestro (Países + Ligas)...")
        try:
            # 1. Países
            countries = await self.api.get_countries()
            logger.info(f"🏳️ Procesando {len(countries)} países...")
            for c in countries:
                await self._upsert_country(c)
            await self.db.flush()
            
            # 2. Ligas
            competitions = await self.api.get_competitions()
            logger.info(f"🏆 Procesando {len(competitions)} ligas...")
            for comp in competitions:
                await self._upsert_competition(comp)
            
            await self.db.commit()
            logger.info(f"✅ Catálogo maestro sincronizado: {self.stats}")
            await self._log_sync("sync_countries_and_competitions")
        except Exception as e:
            logger.error(f"💥 Error en sync_countries_and_competitions: {e}")
            await self._log_sync("sync_countries_and_competitions", status="failed", error=str(e))
        return self.stats

    async def sync_match_statistics(self, match_id: int) -> bool:
        """Sincroniza estadísticas detalladas de un partido."""
        try:
            # 1. Obtener external_id y teams
            stmt = select(Match).where(Match.id == match_id)
            res = await self.db.execute(stmt)
            match_obj = res.scalar_one_or_none()
            if not match_obj or not match_obj.external_id: return False
            
            # 2. Consultar API
            raw_stats = await self.api.get_match_stats(match_obj.external_id)
            if not raw_stats: return False
            
            # 3. Procesar estadísticas
            # LiveScore agrupa por categorías, necesitamos identificar a qué equipo pertenece cada valor
            # El formato suele ser: {"category": "Shots", "home": "10", "away": "5"}
            for stat in raw_stats:
                # Home
                await self._upsert_match_statistic(
                    match_id=match_id,
                    team_id=match_obj.home_team_id,
                    data={"category": stat.get("category"), "value": stat.get("home")}
                )
                # Away
                await self._upsert_match_statistic(
                    match_id=match_id,
                    team_id=match_obj.away_team_id,
                    data={"category": stat.get("category"), "value": stat.get("away")}
                )
            
            await self.db.commit()
            return True
        except Exception as e:
            logger.error(f"❌ Error sincronizando stats para match {match_id}: {e}")
            return False

    async def sync_top_scorers(self, competition_id: int) -> bool:
        """Sincroniza la lista de goleadores de una competición."""
        try:
            # 1. Obtener external_id
            stmt = select(Competition.external_id).where(Competition.id == competition_id)
            res = await self.db.execute(stmt)
            ext_id = res.scalar_one_or_none()
            if not ext_id: return False
            
            # 2. Consultar API
            raw_scorers = await self.api.get_topscorers(ext_id)
            if not raw_scorers: return False
            
            # 3. Upsert
            print(f"DEBUG: Found {len(raw_scorers)} scorers for competition {competition_id}")
            for scorer in raw_scorers:
                await self._upsert_top_scorer(competition_id, scorer)
            
            await self.db.commit()
            print(f"DEBUG: Committed {len(raw_scorers)} scorers for competition {competition_id}")
            return True
        except Exception as e:
            logger.error(f"❌ Error sincronizando goleadores para comp {competition_id}: {e}")
            return False
