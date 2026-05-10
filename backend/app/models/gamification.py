"""Sistema de gamificación: niveles, XP y rachas."""
from __future__ import annotations

import enum
from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import DateTime, Enum as SQLEnum, ForeignKey, Integer, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func

from app.database import Base

if TYPE_CHECKING:
    from app.models.user import User


class BadgeType(str, enum.Enum):
    FIRST_PICK     = "first_pick"
    PERFECT_DAY    = "perfect_day"
    STREAK_7       = "streak_7"
    PREDICTOR_GOLD = "predictor_gold"


class UserLevel(Base):
    """Nivel y experiencia acumulada del usuario."""
    __tablename__ = "user_levels"

    id:             Mapped[int]      = mapped_column(Integer, primary_key=True)
    user_id:        Mapped[int]      = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), unique=True, index=True)
    level:          Mapped[int]      = mapped_column(Integer, default=1)
    xp_total:       Mapped[int]      = mapped_column(Integer, default=0)
    unlocked_perks: Mapped[str]      = mapped_column(Text, default="[]")
    updated_at:     Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    # ── Relaciones ────────────────────────────────────────────────────────────
    user: Mapped[User] = relationship("User")

    def __repr__(self) -> str:
        return f"<UserLevel(user={self.user_id}, lvl={self.level}, xp={self.xp_total})>"


class UserStreak(Base):
    """Racha actual del usuario para gamificación."""
    __tablename__ = "user_streaks"

    id:             Mapped[int]      = mapped_column(Integer, primary_key=True)
    user_id:        Mapped[int]      = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), unique=True, index=True)
    current_streak: Mapped[int]      = mapped_column(Integer, default=0)
    last_activity:  Mapped[datetime] = mapped_column(DateTime(timezone=True))

    # ── Relaciones ────────────────────────────────────────────────────────────
    user: Mapped[User] = relationship("User")

    def __repr__(self) -> str:
        return f"<UserStreak(user={self.user_id}, streak={self.current_streak})>"
