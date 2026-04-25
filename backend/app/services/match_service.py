# backend/app/services/match_service.py
import logging
from datetime import datetime, date, timedelta
from typing import List, Optional
from sqlalchemy import select, and_
from sqlalchemy.orm import selectinload
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.match import Match

logger = logging.getLogger(__name__)

class MatchService:
    async def get_today_matches(self, db: AsyncSession) -> List[Match]:
        """
        Obtiene los partidos programados para el día de hoy.
        Incluye relaciones con equipos, competición y predicción.
        """
        today_start = datetime.combine(date.today(), datetime.min.time())
        today_end = today_start + timedelta(days=1)
        
        stmt = (
            select(Match)
            .where(and_(Match.scheduled_at >= today_start, Match.scheduled_at < today_end))
            .options(
                selectinload(Match.home_team),
                selectinload(Match.away_team),
                selectinload(Match.competition),
                selectinload(Match.prediction)
            )
            .order_by(Match.scheduled_at.asc())
        )
        
        result = await db.execute(stmt)
        return result.scalars().all()

    async def get_live_matches(self, db: AsyncSession) -> List[Match]:
        """
        Obtiene los partidos que se están jugando actualmente.
        """
        stmt = (
            select(Match)
            .where(Match.status.in_(['in_progress', 'live', 'HT', 'IN PLAY', 'HALF TIME BREAK']))
            .options(
                selectinload(Match.home_team),
                selectinload(Match.away_team),
                selectinload(Match.competition),
                selectinload(Match.prediction)
            )
        )
        result = await db.execute(stmt)
        return result.scalars().all()

    async def get_match_by_id(self, db: AsyncSession, match_id: int) -> Optional[Match]:
        """
        Obtiene el detalle completo de un partido por su ID.
        """
        stmt = (
            select(Match)
            .where(Match.id == match_id)
            .options(
                selectinload(Match.home_team),
                selectinload(Match.away_team),
                selectinload(Match.competition),
                selectinload(Match.prediction),
                selectinload(Match.events),
                selectinload(Match.statistics)
            )
        )
        result = await db.execute(stmt)
        return result.scalar_one_or_none()
