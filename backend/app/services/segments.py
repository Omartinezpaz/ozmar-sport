from sqlalchemy import select, func, and_
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.user import User
from app.models.quiniela import QuinielaEntry
from typing import List, Optional
from datetime import datetime, timedelta, timezone

class SegmentBuilder:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.filters = []

    def by_role(self, role: str):
        self.filters.append(User.role == role)
        return self

    def not_participated_in_quiniela(self, quiniela_id: int):
        # Subquery para usuarios que YA participaron
        subq = select(QuinielaEntry.user_id).where(QuinielaEntry.quiniela_id == quiniela_id)
        self.filters.append(~User.id.in_(subq))
        return self

    def inactive_for_days(self, days: int):
        cutoff = datetime.now(timezone.utc) - timedelta(days=days)
        self.filters.append(User.last_login_at < cutoff)
        return self

    async def get_users(self) -> List[User]:
        stmt = select(User).where(and_(*self.filters))
        res = await self.db.execute(stmt)
        return res.scalars().all()

async def get_target_users_for_reminder(db: AsyncSession, quiniela_id: int) -> List[User]:
    """Usuarios que no han llenado su quiniela y tienen recordatorios activos."""
    builder = SegmentBuilder(db)
    # Aquí podríamos filtrar por UserEmailPrefs.quiniela_reminders una vez que los datos existan
    return await builder.not_participated_in_quiniela(quiniela_id).get_users()
