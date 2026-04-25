# backend/app/services/team_service.py
import logging
from typing import List, Optional
from sqlalchemy import select, or_
from sqlalchemy.orm import selectinload
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.team import Team
from app.models.player import Player, TeamSquad

logger = logging.getLogger(__name__)

class TeamService:
    async def get_team_by_id(self, db: AsyncSession, team_id: int) -> Optional[Team]:
        """Obtiene un equipo por su ID."""
        stmt = select(Team).where(Team.id == team_id)
        result = await db.execute(stmt)
        return result.scalar_one_or_none()

    async def search_teams(self, db: AsyncSession, query: str) -> List[Team]:
        """Busca equipos por nombre."""
        stmt = select(Team).where(Team.name.ilike(f"%{query}%")).limit(20)
        result = await db.execute(stmt)
        return result.scalars().all()

    async def get_team_squad(self, db: AsyncSession, team_id: int) -> List[dict]:
        """Obtiene la plantilla de un equipo."""
        stmt = (
            select(Player, TeamSquad.number)
            .join(TeamSquad, Player.id == TeamSquad.player_id)
            .where(TeamSquad.team_id == team_id)
        )
        result = await db.execute(stmt)
        squad = []
        for player, number in result.all():
            p_dict = {
                "id": player.id,
                "name": player.name,
                "position": player.position,
                "photo_url": player.photo_url,
                "number": number
            }
            squad.append(p_dict)
        return squad
