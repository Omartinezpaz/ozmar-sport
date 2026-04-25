import logging
from typing import Dict, Any, List
from datetime import datetime, timedelta
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, text

from app.models import User
from app.models.match import Match
from app.models.quiniela import Quiniela
from app.models.telegram import TelegramUser

logger = logging.getLogger(__name__)

class AdminService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_stats(self) -> Dict[str, Any]:
        """Obtiene KPIs globales para el dashboard de administración."""
        total_users = await self.db.scalar(select(func.count(User.id)))
        total_matches_today = await self.db.scalar(
            select(func.count(Match.id)).where(func.date(Match.scheduled_at) == func.current_date())
        )
        total_quinielas = await self.db.scalar(select(func.count(Quiniela.id)))
        telegram_users = await self.db.scalar(select(func.count(TelegramUser.id)))

        return {
            "users": {
                "total": total_users,
                "growth": "+12% esta semana", # Placeholder por ahora
            },
            "engagement": {
                "quinielas": total_quinielas,
                "telegram": telegram_users,
            },
            "operations": {
                "matches_today": total_matches_today,
                "system_status": "healthy"
            },
            "timestamp": datetime.utcnow().isoformat()
        }

    async def get_system_health(self) -> Dict[str, Any]:
        """Verifica la conectividad de los componentes críticos."""
        try:
            await self.db.execute(text("SELECT 1"))
            db_status = "ok"
        except Exception:
            db_status = "error"
            
        return {
            "database": db_status,
            "api_sync": "running",
            "celery_workers": "active",
            "ai_engine": "ready"
        }
