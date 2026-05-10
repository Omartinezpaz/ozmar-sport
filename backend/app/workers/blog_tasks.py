# backend/app/workers/blog_tasks.py
import asyncio
import logging
import random
import gc
import psutil
from celery import shared_task
from sqlalchemy import select
from sqlalchemy.orm import joinedload
from app.database import async_session_maker
from app.services.blog_service import BlogService
from app.models.match import Match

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

@shared_task(bind=True, max_retries=3, default_retry_delay=300)
def generate_daily_blog_posts(self):
    """
    Tarea diaria para generar artículos de blog basados en tendencias.
    Incluye chequeos de salud (CPU/RAM) para evitar reinicios del sistema.
    """
    try:
        async def _execute():
            # 0. Chequeo de Salud Inicial
            mem = psutil.virtual_memory().percent
            cpu = psutil.cpu_percent(interval=1)
            
            if mem > 92.0 or cpu > 80.0:
                logger.warning(f"⚠️ Abortando generación de blog por alta carga: RAM {mem}%, CPU {cpu}%")
                return 0

            async with async_session_maker() as db:
                # 1. Obtener temas tendencia
                topics = await BlogService.get_trending_topics(db)
                
                if not topics:
                    logger.warning("No trending topics found for blog generation.")
                    return 0
                
                # 2. Seleccionar uno o dos temas al azar para no saturar
                selected_topics = random.sample(topics, min(len(topics), 2))
                
                generated_count = 0
                for item in selected_topics:
                    # Chequeo por post
                    if psutil.virtual_memory().percent > 90.0:
                        logger.error("🛑 Memoria crítica alcanzada durante generación de blog. Deteniendo.")
                        break

                    context_data = "No hay datos adicionales disponibles."
                    
                    # 3. Si hay un match_id, obtener contexto real
                    if item.get("match_id"):
                        stmt = (
                            select(Match)
                            .options(
                                joinedload(Match.home_team), 
                                joinedload(Match.away_team),
                                joinedload(Match.competition),
                                joinedload(Match.prediction)
                            )
                            .where(Match.id == item["match_id"])
                        )
                        result = await db.execute(stmt)
                        match_obj = result.scalar_one_or_none()
                        if match_obj:
                            context_data = await BlogService._build_match_context(db, match_obj)
                    
                    # 4. Generar borrador con contexto
                    logger.info(f"✍️ Generando post IA para tópico: {item['topic']}")
                    post = await BlogService.generate_ai_draft(
                        db, 
                        topic=item["topic"], 
                        keywords=item["keywords"],
                        context_data=context_data
                    )
                    
                    # 5. Auto-publicar (demo mode)
                    await BlogService.publish_post(db, post.id)
                    generated_count += 1
                    
                    # Limpieza y respiro
                    gc.collect()
                    await asyncio.sleep(2.0) # Pausa para enfriar CPU tras Ollama
                
                return generated_count

        count = _run_async(_execute())
        logger.info(f"✅ AI Blog Engine: {count} posts generated and published.")
        return count
    except Exception as exc:
        logger.error(f"❌ Error in blog generation task: {exc}")
        raise self.retry(exc=exc)

