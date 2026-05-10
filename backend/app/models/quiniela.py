"""Quinielas, jornadas y participaciones de usuarios."""
from __future__ import annotations

from datetime import datetime
from typing import TYPE_CHECKING, List, Optional

from sqlalchemy import Boolean, DateTime, Float, ForeignKey, Integer, String
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func

from app.database import Base

if TYPE_CHECKING:
    from app.models.match import Match
    from app.models.user import User


class Quiniela(Base):
    """Evento de quiniela con jornada, reglas de scoring y participaciones."""
    __tablename__ = "quinielas"

    id:          Mapped[int]           = mapped_column(Integer, primary_key=True, index=True)
    name:        Mapped[str]           = mapped_column(String(100), nullable=False, index=True)
    season_week: Mapped[int]           = mapped_column(Integer, nullable=False)
    status:      Mapped[str]           = mapped_column(String(20), default="open", index=True)
    is_public:   Mapped[bool]          = mapped_column(Boolean, default=True, index=True)
    invite_code: Mapped[Optional[str]] = mapped_column(String(10), unique=True, index=True)

    start_date:    Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True))
    end_date:      Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True))
    prize_pool:    Mapped[float]              = mapped_column(Float, default=0.0)
    scoring_rules: Mapped[dict]              = mapped_column(JSONB, default=lambda: {"win": 3, "draw": 1, "exact": 5})

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    # ── Relaciones ────────────────────────────────────────────────────────────
    entries: Mapped[List[QuinielaEntry]] = relationship("QuinielaEntry", back_populates="quiniela", cascade="all, delete-orphan")
    matches: Mapped[List[QuinielaMatch]] = relationship("QuinielaMatch", back_populates="quiniela", cascade="all, delete-orphan")

    def __repr__(self) -> str:
        return f"<Quiniela(id={self.id}, name={self.name!r}, status={self.status!r})>"


class QuinielaMatch(Base):
    """Partido incluido en una jornada de quiniela."""
    __tablename__ = "quiniela_matches"

    id:          Mapped[int]           = mapped_column(Integer, primary_key=True)
    quiniela_id: Mapped[int]           = mapped_column(ForeignKey("quinielas.id", ondelete="CASCADE"), index=True)
    match_id:    Mapped[int]           = mapped_column(ForeignKey("matches.id", ondelete="CASCADE"), index=True)
    odds_snapshot: Mapped[Optional[dict]] = mapped_column(JSONB)
    order_index: Mapped[int]           = mapped_column(Integer, default=0)

    # ── Relaciones ────────────────────────────────────────────────────────────
    quiniela: Mapped[Quiniela] = relationship("Quiniela", back_populates="matches")
    match:    Mapped[Match]    = relationship("Match",    back_populates="quiniela_matches")

    def __repr__(self) -> str:
        return f"<QuinielaMatch(quiniela={self.quiniela_id}, match={self.match_id})>"


class QuinielaEntry(Base):
    """Participación de un usuario en una quiniela con picks y anti-cheat."""
    __tablename__ = "quiniela_entries"

    id:          Mapped[int]  = mapped_column(Integer, primary_key=True, index=True)
    user_id:     Mapped[int]  = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    quiniela_id: Mapped[int]  = mapped_column(ForeignKey("quinielas.id", ondelete="CASCADE"), nullable=False, index=True)
    picks_json:  Mapped[dict] = mapped_column(JSONB, nullable=False)

    # ── Anti-cheat ────────────────────────────────────────────────────────────
    submission_hash: Mapped[Optional[str]] = mapped_column(String(64))
    ip_address:      Mapped[Optional[str]] = mapped_column(String(45))
    user_agent:      Mapped[Optional[str]] = mapped_column(String(500))

    # ── Resultado ─────────────────────────────────────────────────────────────
    points: Mapped[int]           = mapped_column(Integer, default=0)
    rank:   Mapped[Optional[int]] = mapped_column(Integer)

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    # ── Relaciones ────────────────────────────────────────────────────────────
    user:     Mapped[User]     = relationship("User",     back_populates="quiniela_entries")
    quiniela: Mapped[Quiniela] = relationship("Quiniela", back_populates="entries")

    def __repr__(self) -> str:
        return f"<QuinielaEntry(user={self.user_id}, quiniela={self.quiniela_id}, pts={self.points})>"
