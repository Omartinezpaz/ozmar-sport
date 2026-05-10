# backend/app/services/competition_service.py
import logging
from typing import List, Optional
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.competition import Competition
from app.models.standing import Standing

logger = logging.getLogger(__name__)

class CompetitionService:
    async def get_active_competitions(self, db: AsyncSession) -> List[Competition]:
        """Obtiene la lista de competiciones activas."""
        stmt = select(Competition).order_by(Competition.name.asc())
        result = await db.execute(stmt)
        return result.scalars().all()

    async def get_competition_by_id(self, db: AsyncSession, comp_id: int) -> Optional[Competition]:
        """Obtiene el detalle de una competición."""
        stmt = select(Competition).where(Competition.id == comp_id)
        result = await db.execute(stmt)
        return result.scalar_one_or_none()

    async def get_standings(self, db: AsyncSession, comp_id: int) -> List[Standing]:
        """
        Obtiene la tabla de posiciones de una competición.
        Nota: En la DB real, esto suele estar vinculado a una 'season_id'.
        """
        # Primero buscamos la temporada activa si existiera, por ahora filtramos por comp_id
        stmt = (
            select(Standing)
            .where(Standing.competition_id == comp_id)
            .options(selectinload(Standing.team))
            .order_by(Standing.position.asc())
        )
        result = await db.execute(stmt)
        return result.scalars().all()

    async def search_competitions(self, db: AsyncSession, query: str, limit: int = 10) -> List[Competition]:
        """Busca competiciones por nombre de forma segura."""
        if not query or len(query) < 2:
            return []
        
        # Uso de LIKE con parámetro sanitizado por SQLAlchemy para prevenir SQL Injection
        search_pattern = f"%{query}%"
        stmt = (
            select(Competition)
            .where(Competition.name.ilike(search_pattern))
            .where(Competition.is_active == True)
            .order_by(Competition.is_featured.desc(), Competition.name.asc())
            .limit(limit)
        )
        result = await db.execute(stmt)
        return result.scalars().all()
