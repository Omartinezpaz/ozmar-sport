"""
Tareas Celery para ingestión de datos deportivos.
Wrapper asíncrono para compatibilidad con SQLAlchemy 2.0 Async.
"""
import asyncio
import logging
from celery import shared_task
from app.database import async_session_maker
from app.services.livescore_client import LiveScoreClient
from app.services.data_ingestion import DataIngestionService

logger = logging.getLogger(__name__)

def _run_async(coro):
    """Ejecuta corutinas async dentro de workers Celery (síncronos por defecto)."""
    return asyncio.run(coro)

@shared_task(bind=True, max_retries=3, default_retry_delay=60, acks_late=True)
def sync_live_scores_task(self):
    """Actualiza marcadores de partidos en vivo."""
    try:
        async def _execute():
            async with async_session_maker() as db:
                client = LiveScoreClient()
                service = DataIngestionService(db, client)
                stats = await service.sync_live_scores()
                await db.commit()
                await client.aclose()
                return stats
        result = _run_async(_execute())
        logger.info(f"✅ Live scores synced: {result}")
        return result
    except Exception as exc:
        logger.error(f"❌ Error en live scores: {exc}")
        raise self.retry(exc=exc)

@shared_task(bind=True, max_retries=3, default_retry_delay=120, acks_late=True)
def sync_fixtures_task(self, date=None):
    """Sincroniza calendario de partidos (competitions, teams, matches)."""
    try:
        async def _execute():
            async with async_session_maker() as db:
                client = LiveScoreClient()
                service = DataIngestionService(db, client)
                result_data = await service.sync_fixtures(date=date)
                await db.commit()
                await client.aclose()
                
                # Disparar predicciones asíncronas para los partidos sincronizados
                from app.workers.prediction_tasks import predict_single_match
                match_ids = result_data.get("match_ids", [])
                logger.info(f"🧠 Encolando {len(match_ids)} predicciones...")
                for mid in match_ids:
                    predict_single_match.delay(mid)
                
                return result_data
        result = _run_async(_execute())
        logger.info(f"✅ Fixtures synced and predictions queued: {result.get('created')} created, {result.get('updated')} updated")
        return result
    except Exception as exc:
        logger.error(f"❌ Error en fixtures: {exc}")
        raise self.retry(exc=exc)

@shared_task(bind=True, max_retries=3, default_retry_delay=300)
def sync_standings_task(self, league_ids=None):
    """Sincroniza la tabla de posiciones para ligas específicas o las destacadas."""
    try:
        if not league_ids:
            # Ligas principales por defecto (Premier, LaLiga, etc)
            league_ids = [2021, 2012, 2019, 2002, 2015] # Ejemplo IDs
        
        async def _execute():
            async with async_session_maker() as db:
                client = LiveScoreClient()
                service = DataIngestionService(db, client)
                for lid in league_ids:
                    await service.sync_standings(lid)
                await db.commit()
                await client.aclose()
        
        _run_async(_execute())
        logger.info(f"✅ Standings for leagues {league_ids} synced successfully.")
    except Exception as exc:
        logger.error(f"❌ Error en sync_standings_task: {exc}")
        raise self.retry(exc=exc)

@shared_task(bind=True, max_retries=2, default_retry_delay=600)
def sync_countries_and_competitions_task(self):
    """Sincroniza el catálogo maestro de países y ligas (Semanal)."""
    try:
        async def _execute():
            async with async_session_maker() as db:
                client = LiveScoreClient()
                service = DataIngestionService(db, client)
                stats = await service.sync_countries_and_competitions()
                await db.commit()
                await client.aclose()
                return stats
        result = _run_async(_execute())
        return result
    except Exception as exc:
        logger.error(f"❌ Error en sync_countries_and_competitions_task: {exc}")
        raise self.retry(exc=exc)
