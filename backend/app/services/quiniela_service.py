"""Servicio de gestión y scoring de Quinielas"""
import logging
from typing import List, Dict, Optional
from datetime import datetime
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, desc
from sqlalchemy.orm import joinedload
from app.models.quiniela import Quiniela, QuinielaMatch, QuinielaEntry
from app.models.match import Match
from app.models.user import User
from app.schemas.quiniela import QuinielaCreate, QuinielaEntryCreate
import uuid
import string
import random

logger = logging.getLogger(__name__)

class QuinielaService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_active_quinielas(self) -> List[Quiniela]:
        """Obtiene las quinielas abiertas para participación."""
        query = select(Quiniela).where(
            Quiniela.status == "open",
            Quiniela.is_public == True
        ).order_by(Quiniela.end_date)
        result = await self.db.execute(query)
        return result.scalars().all()

    async def get_quiniela_by_id(self, quiniela_id: int) -> Optional[Quiniela]:
        """Obtiene el detalle de una quiniela con sus partidos vinculados."""
        query = select(Quiniela).options(
            joinedload(Quiniela.matches).joinedload(QuinielaMatch.match)
        ).where(Quiniela.id == quiniela_id)
        result = await self.db.execute(query)
        return result.scalar_one_or_none()

    async def create_quiniela(self, data: QuinielaCreate) -> Quiniela:
        """Crea una nueva quiniela (Admin)."""
        # Generate a unique invite code (e.g. 6 chars uppercase + numbers)
        invite_code = ''.join(random.choices(string.ascii_uppercase + string.digits, k=6))
        
        quiniela = Quiniela(
            name=data.name,
            season_week=data.season_week,
            status=data.status,
            is_public=data.is_public,
            invite_code=invite_code,
            start_date=data.start_date,
            end_date=data.end_date,
            prize_pool=data.prize_pool,
            scoring_rules=data.scoring_rules
        )
        self.db.add(quiniela)
        await self.db.flush()

        for idx, m_id in enumerate(data.match_ids):
            q_match = QuinielaMatch(
                quiniela_id=quiniela.id,
                match_id=m_id,
                order_index=idx
            )
            self.db.add(q_match)
        
        await self.db.commit()
        await self.db.refresh(quiniela)
        return quiniela

    async def submit_entry(self, user_id: int, data: QuinielaEntryCreate) -> QuinielaEntry:
        """Registra la participación de un usuario."""
        # Verificar si ya existe una entrada
        existing = await self.db.execute(
            select(QuinielaEntry).where(
                QuinielaEntry.user_id == user_id,
                QuinielaEntry.quiniela_id == data.quiniela_id
            )
        )
        entry = existing.scalar_one_or_none()
        
        if entry:
            entry.picks_json = data.picks
            entry.created_at = func.now()
        else:
            entry = QuinielaEntry(
                user_id=user_id,
                quiniela_id=data.quiniela_id,
                picks_json=data.picks
            )
            self.db.add(entry)
            
        await self.db.commit()
        await self.db.refresh(entry)
        return entry

    async def get_quiniela_by_code(self, code: str) -> Optional[Quiniela]:
        """Busca una quiniela por su código de invitación."""
        query = select(Quiniela).where(Quiniela.invite_code == code.upper())
        result = await self.db.execute(query)
        return result.scalar_one_or_none()

    async def get_quiniela_leaderboard(self, quiniela_id: int, limit: int = 100) -> List[Dict]:
        """Obtiene el ranking de una quiniela específica."""
        query = select(
            User.username,
            User.avatar_url,
            QuinielaEntry.points,
            QuinielaEntry.rank
        ).join(QuinielaEntry, QuinielaEntry.user_id == User.id)\
         .where(QuinielaEntry.quiniela_id == quiniela_id)\
         .order_by(desc(QuinielaEntry.points), QuinielaEntry.created_at)\
         .limit(limit)
        
        result = await self.db.execute(query)
        return [dict(r._mapping) for r in result]

    async def get_user_entries(self, user_id: int) -> List[QuinielaEntry]:
        """Obtiene todas las participaciones de un usuario."""
        query = select(QuinielaEntry).options(
            joinedload(QuinielaEntry.quiniela)
        ).where(QuinielaEntry.user_id == user_id).order_by(desc(QuinielaEntry.created_at))
        
        result = await self.db.execute(query)
        return result.scalars().all()
