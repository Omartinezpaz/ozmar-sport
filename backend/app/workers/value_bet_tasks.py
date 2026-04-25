from app.workers.celery_app import celery_app
from app.services.value_bet_engine import ValueBetEngine
from app.database import async_session_maker
import asyncio
import logging

logger = logging.getLogger(__name__)

@celery_app.task(name="scan_for_value_bets")
def scan_for_value_bets_task():
    """Tarea periódica para escanear el mercado en busca de valor."""
    
    async def _run():
        async with async_session_maker() as db:
            await ValueBetEngine.run_scan(db)
            
    loop = asyncio.get_event_loop()
    if loop.is_running():
        asyncio.ensure_future(_run())
    else:
        loop.run_until_complete(_run())
