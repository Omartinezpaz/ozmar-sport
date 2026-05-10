# backend/app/workers/seo_tasks.py
"""
Tareas en segundo plano relacionadas con SEO.
"""
import logging
import asyncio
from app.workers.celery_app import celery_app
from app.services.seo_service import SEOService
from app.config import settings

logger = logging.getLogger(__name__)

@celery_app.task(name="app.workers.seo_tasks.ping_search_engines_task")
def ping_search_engines_task():
    """
    Tarea para notificar a los buscadores sobre actualizaciones del sitemap.
    """
    if not settings.SEO_PING_ENABLED:
        logger.info("SEO Ping deshabilitado en configuración.")
        return

    logger.info("Iniciando ping a motores de búsqueda...")
    try:
        loop = asyncio.get_event_loop()
        loop.run_until_complete(SEOService.ping_search_engines())
        logger.info("Ping a motores de búsqueda completado con éxito.")
    except Exception as e:
        logger.error(f"Error en ping_search_engines_task: {e}")

@celery_app.task(name="app.workers.seo_tasks.refresh_sitemap_cache")
def refresh_sitemap_cache():
    """
    Tarea para regenerar el sitemap en caché de forma proactiva.
    """
    from app.database import async_session_maker
    
    async def _refresh():
        async with async_session_maker() as db:
            logger.info("Regenerando sitemap en caché...")
            await SEOService.generate_sitemap_xml(db)
            logger.info("Sitemap regenerado con éxito.")

    try:
        loop = asyncio.get_event_loop()
        loop.run_until_complete(_refresh())
    except Exception as e:
        logger.error(f"Error en refresh_sitemap_cache: {e}")
