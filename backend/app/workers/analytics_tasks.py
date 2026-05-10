import logging
import asyncio
from datetime import datetime, timedelta
from celery import shared_task
from sqlalchemy import text, select
from app.database import async_session_maker
from app.models.match import Match
from app.services.xg_ingestion_service import XGIngestionService
from app.services.lineup_service import LineupService

logger = logging.getLogger(__name__)

def _run_async(coro):
    """Ejecuta corutinas async dentro de workers Celery."""
    try:
        loop = asyncio.get_event_loop()
    except RuntimeError:
        loop = asyncio.new_event_loop()
        asyncio.set_event_loop(loop)
    
    if loop.is_running():
        return asyncio.ensure_future(coro)
    else:
        return loop.run_until_complete(coro)

@shared_task(name="app.workers.analytics_tasks.refresh_analytics_views")
def refresh_analytics_views():
    """
    Refresca las vistas materializadas para analítica.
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

    _run_async(_refresh())

@shared_task(name="app.workers.analytics_tasks.fetch_advanced_metrics")
def fetch_advanced_metrics():
    """Captura xG y alineaciones para partidos recientes y próximos."""
    async def _fetch():
        async with async_session_maker() as session:
            # 1. Partidos hoy (para alineaciones)
            try:
                today = datetime.now().date()
                result = await session.execute(
                    select(Match).where(Match.scheduled_at >= today)
                )
                upcoming_matches = result.scalars().all()
                
                for m in upcoming_matches:
                    try:
                        # Sincronizar alineaciones si faltan < 90 min
                        # Usamos naive para evitar conflictos de offset-naive/offset-aware si hay mezcla
                        now = datetime.now()
                        match_time = m.scheduled_at.replace(tzinfo=None) if m.scheduled_at.tzinfo else m.scheduled_at
                        
                        if timedelta(0) <= (match_time - now) <= timedelta(minutes=90):
                            await LineupService.sync_confirmed_lineup(session, m.id)
                            await session.commit() # Commit por partido para no perder todo si uno falla
                    except Exception as e:
                        logger.error(f"Error procesando alineación para match {m.id}: {e}")
                        await session.rollback()
                
                # 2. Partidos finalizados ayer/hoy (para xG)
                yesterday = today - timedelta(days=1)
                result = await session.execute(
                    select(Match).where(Match.status == "finished", Match.scheduled_at >= yesterday)
                )
                finished_matches = result.scalars().all()
                
                for m in finished_matches:
                    try:
                        await XGIngestionService.fetch_and_store_match_xg(session, m.id)
                        await session.commit() # Commit por partido
                    except Exception as e:
                        logger.error(f"Error procesando xG para match {m.id}: {e}")
                        await session.rollback()
                
            except Exception as e:
                logger.error(f"Error crítico en fetch_advanced_metrics: {e}")
                await session.rollback()

    _run_async(_fetch())
