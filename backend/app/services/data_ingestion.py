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

from app.models import Competition, Team, Match, CompetitionSeason, Player, MatchEvent, Standing, ApiSyncLog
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
            'NotStarted': 'scheduled',
            'InProgress': 'live',
            'HalfTime': 'half_time',
            'Finished': 'finished',
            'Postponed': 'postponed',
            'Cancelled': 'cancelled',
            'Suspended': 'suspended',
        }
        return {
            'external_id': str(raw.get('id', '')),
            'scheduled_at': raw.get('date', '') + ' ' + raw.get('time', '00:00:00'),
            'status': status_map.get(raw.get('status', 'NotStarted'), 'scheduled'),
            'minute': raw.get('minute'),
            'score_home': raw.get('score', {}).get('home') if isinstance(raw.get('score'), dict) else None,
            'score_away': raw.get('score', {}).get('away') if isinstance(raw.get('score'), dict) else None,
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
            if not create_placeholder: return None
            external_id = "UNKNOWN"
        
        stmt = select(model_cls.id).where(model_cls.external_id == external_id)
        result = await self.db.execute(stmt)
        record_id = result.scalar_one_or_none()
        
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
                "flag_url": stmt.excluded.flag_url,
                "updated_at": datetime.now(timezone.utc)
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
        raw_comp_name = data.get("competition_name") or league_data.get("name") or data.get("league_name")
        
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
        
        new_status = data.get("status", "scheduled")
        if new_status == "Finished": new_status = "finished" 

        # --- DETECCIÓN DE GOLES (Solo para partidos en vivo) ---
        new_score_home = data.get("homeScore", {}).get("current") if isinstance(data.get("homeScore"), dict) else None
        new_score_away = data.get("awayScore", {}).get("current") if isinstance(data.get("awayScore"), dict) else None
        
        if data.get("status") == "live":
            # Re-cargar partido previo para comparar marcador
            stmt_prev = select(Match).where(Match.external_id == external_id)
            res_prev = await self.db.execute(stmt_prev)
            old_match = res_prev.scalar_one_or_none()
            
            if old_match and (old_match.score_home != new_score_home or old_match.score_away != new_score_away):
                event = {
                    "match_id": external_id,
                    "score_home": new_score_home,
                    "score_away": new_score_away,
                    "minute": data.get("time", {}).get("minute") if isinstance(data.get("time"), dict) else None,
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
                "minute": stmt.excluded.minute,
                "venue": stmt.excluded.venue,
                "raw_data": stmt.excluded.raw_data,
                "updated_at": datetime.now(timezone.utc),
                "last_synced_at": datetime.now(timezone.utc)
            }
        )
        stmt = stmt.returning(Match.id)
        result = await self.db.execute(stmt)
        match_id = result.scalar_one()
        
        # SI EL PARTIDO ACABA DE FINALIZAR -> ACTUALIZAR ELO Y LIQUIDAR
        if new_status == "finished" and old_status != "finished":
            logger.info(f"🏆 Partido {external_id} finalizado. Actualizando ratings ELO y liquidando...")
            from app.services.elo_service import EloService
            from app.workers.settlement_tasks import post_match_settlement
            
            # 1. ELO (Sync)
            m_res = await self.db.execute(select(Match).where(Match.id == match_id))
            m_obj = m_res.scalar_one()
            await EloService.update_elo_after_match(self.db, m_obj)
            
            # 2. Settlement (Async via Celery)
            post_match_settlement.delay(match_id)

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
            
            # 2. Sincronizar Partidos
            raw_matches = await self.api.get_fixtures(date=date)
            logger.info(f"⚽ Procesando {len(raw_matches)} partidos...")
            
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
