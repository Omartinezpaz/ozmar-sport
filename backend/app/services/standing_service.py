# backend/app/services/standing_service.py
from typing import List
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import joinedload
from app.models.standing import Standing
from app.models.competition import Competition

class StandingService:
    async def get_standings_by_competition_code(self, db: AsyncSession, competition_code: str) -> List[Standing]:
        """
        Obtiene la tabla de posiciones filtrada por el código de la competición (ej: 'premier-league').
        """
        stmt = (
            select(Standing)
            .join(Competition)
            .where(Competition.slug == competition_code)
            .options(joinedload(Standing.team))
            .order_by(Standing.rank)
        )
        result = await db.execute(stmt)
        return result.scalars().all()

    async def get_standings_by_competition_id(self, db: AsyncSession, competition_id: int) -> List[Standing]:
        """
        Obtiene la tabla de posiciones por ID de competición.
        """
        stmt = (
            select(Standing)
            .where(Standing.competition_id == competition_id)
            .options(joinedload(Standing.team))
            .order_by(Standing.rank)
        )
        result = await db.execute(stmt)
        return result.scalars().all()
