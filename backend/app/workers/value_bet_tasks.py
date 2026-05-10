from celery import shared_task
from app.services.value_bet_engine import ValueBetEngine
from app.database import async_session_maker
import asyncio
import logging

logger = logging.getLogger(__name__)

@shared_task(name="scan_for_value_bets")
def scan_for_value_bets_task():
    """Tarea periódica para escanear el mercado en busca de valor."""
    logger.info("🚀 Iniciando escaneo periódico de Value Bets...")
    
    async def _run():
        try:
            async with async_session_maker() as db:
                summary = await ValueBetEngine.run_scan(db)
                logger.info(f"✅ Escaneo completado: {summary}")
        except Exception as e:
            logger.error(f"❌ Error en scan_for_value_bets_task: {str(e)}")
            raise
            
    try:
        loop = asyncio.get_event_loop()
    except RuntimeError:
        loop = asyncio.new_event_loop()
        asyncio.set_event_loop(loop)

    if loop.is_running():
        # Si ya hay un loop corriendo (raro en worker de celery pero posible con gevent)
        asyncio.ensure_future(_run())
    else:
        loop.run_until_complete(_run())
