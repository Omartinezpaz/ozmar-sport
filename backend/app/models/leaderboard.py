"""Badges de usuario y snapshots de leaderboard."""
from __future__ import annotations

from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import DateTime, Float, ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func

from app.database import Base

if TYPE_CHECKING:
    from app.models.user import User


class UserBadge(Base):
    """Insignia obtenida por un usuario."""
    __tablename__ = "user_badges"

    id:         Mapped[int]      = mapped_column(Integer, primary_key=True)
    user_id:    Mapped[int]      = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    badge_type: Mapped[str]      = mapped_column(String(50), nullable=False)  # streak_5w, roi_top10, etc.
    earned_at:  Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    # ── Relaciones ────────────────────────────────────────────────────────────
    user: Mapped[User] = relationship("User", back_populates="badges")

    def __repr__(self) -> str:
        return f"<UserBadge(user={self.user_id}, badge={self.badge_type!r})>"


class LeaderboardSnapshot(Base):
    """Instantánea diaria/semanal para gráficos de evolución."""
    __tablename__ = "leaderboard_snapshots"

    id:          Mapped[int]      = mapped_column(Integer, primary_key=True)
    user_id:     Mapped[int]      = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    period:      Mapped[str]      = mapped_column(String(20))  # daily, weekly
    rank:        Mapped[int]      = mapped_column(Integer)
    points:      Mapped[float]    = mapped_column(Float)
    roi:         Mapped[float]    = mapped_column(Float)
    accuracy:    Mapped[float]    = mapped_column(Float)
    captured_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    def __repr__(self) -> str:
        return f"<LeaderboardSnapshot(user={self.user_id}, period={self.period!r}, rank={self.rank})>"
