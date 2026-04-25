import asyncio
import logging
from app.workers.celery_app import celery_app
from app.database import async_session_maker
from app.models.user import User
from app.models.leaderboard import LeaderboardSnapshot, UserBadge
from sqlalchemy import select, func, desc

logger = logging.getLogger(__name__)

@celery_app.task(name="app.workers.leaderboard_tasks.refresh_global_stats")
def refresh_global_stats():
    """
    Tarea periódica para calcular puntos, ROI y actualizar el ranking global.
    TODO: Implementar lógica real de puntos basada en picks terminados.
    """
    async def _run():
        async with async_session_maker() as db:
            # Lógica de cálculo... por ahora solo simulamos actividad
            logger.info("Recalculando puntos del leaderboard...")
            # Aquí iría el REFRESH MATERIALIZED VIEW
            
    asyncio.run(_run())
    return True

@celery_app.task(name="app.workers.leaderboard_tasks.check_for_badges")
def check_for_badges(user_id: int):
    """Verifica si un usuario merece nuevos badges tras liquidar un pick/quiniela."""
    async def _run():
        async with async_session_maker() as db:
            stmt = select(User).where(User.id == user_id)
            res = await db.execute(stmt)
            user = res.scalar_one_or_none()
            if not user: return
            
            # Ejemplo: Racha de 5
            if user.current_streak >= 5:
                # Comprobar si ya tiene el badge
                badge_stmt = select(UserBadge).where(
                    UserBadge.user_id == user_id, 
                    UserBadge.badge_type == "streak_5w"
                )
                badge_res = await db.execute(badge_stmt)
                if not badge_res.scalar_one_or_none():
                    new_badge = UserBadge(user_id=user_id, badge_type="streak_5w")
                    db.add(new_badge)
                    await db.commit()
                    logger.info(f"🎖️ Badge 'streak_5w' otorgado a {user.username}")
                    
    asyncio.run(_run())
    return True
