
from app.workers.celery_app import celery_app
from app.database import async_session_maker
from sqlalchemy import text, select
from app.models.match import Match
from app.services.xg_ingestion_service import XGIngestionService
from app.services.lineup_service import LineupService
from datetime import datetime, timedelta
import asyncio
import logging

logger = logging.getLogger(__name__)

@celery_app.task(name="app.workers.analytics_tasks.refresh_analytics_views")
def refresh_analytics_views():
    """
    Tarea síncrona que lanza un loop asíncrono para refrescar las vistas materializadas.
    """
    async def _refresh():
        async with async_session_maker() as session:
            try:
                # Refrescar vista de H2H detallada
                logger.info("Refrescando vista materializada mv_team_h2h_detailed...")
                await session.execute(text("REFRESH MATERIALIZED VIEW CONCURRENTLY mv_team_h2h_detailed;"))
                await session.commit()
                logger.info("Vista mv_team_h2h_detailed refrescada con éxito.")
            except Exception as e:
                logger.error(f"Error al refrescar vistas materializadas: {e}")
                await session.rollback()

    loop = asyncio.get_event_loop()
    if loop.is_running():
        asyncio.ensure_future(_refresh())
    else:
        loop.run_until_complete(_refresh())

@celery_app.task(name="app.workers.analytics_tasks.fetch_advanced_metrics")
def fetch_advanced_metrics():
    """Captura xG y alineaciones para partidos recientes y próximos."""
    async def _fetch():
        async with async_session_maker() as session:
            try:
                # 1. Partidos hoy (para alineaciones)
                today = datetime.now().date()
                result = await session.execute(
                    select(Match).where(Match.scheduled_at >= today)
                )
                upcoming_matches = result.scalars().all()
                
                for m in upcoming_matches:
                    # Sincronizar alineaciones si faltan < 90 min
                    time_until = m.scheduled_at - datetime.now(m.scheduled_at.tzinfo)
                    if timedelta(0) <= time_until <= timedelta(minutes=90):
                        await LineupService.sync_confirmed_lineup(session, m.id)
                
                # 2. Partidos finalizados ayer/hoy (para xG)
                yesterday = today - timedelta(days=1)
                result = await session.execute(
                    select(Match).where(Match.status == "finished", Match.scheduled_at >= yesterday)
                )
                finished_matches = result.scalars().all()
                
                for m in finished_matches:
                    await XGIngestionService.fetch_and_store_match_xg(session, m.id)
                
                await session.commit()
            except Exception as e:
                logger.error(f"Error en fetch_advanced_metrics: {e}")
                await session.rollback()

    loop = asyncio.get_event_loop()
    if loop.is_running():
        asyncio.ensure_future(_fetch())
    else:
        loop.run_until_complete(_fetch())
