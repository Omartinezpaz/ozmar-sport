"""Boletos de apuestas y selecciones individuales para gestión de bankroll."""
from __future__ import annotations

from datetime import datetime
from typing import TYPE_CHECKING, List, Optional

from sqlalchemy import Boolean, DateTime, ForeignKey, Integer, Numeric, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func

from app.database import Base

if TYPE_CHECKING:
    from app.models.match import Match
    from app.models.user import User


class BettingSlip(Base):
    """Boleto de apuestas personal para gestión de bankroll."""
    __tablename__ = "betting_slips"

    # ── Identidad ─────────────────────────────────────────────────────────────
    id:      Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)

    # ── Datos ─────────────────────────────────────────────────────────────────
    name:        Mapped[str]           = mapped_column(String(100), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text)
    is_public:   Mapped[bool]          = mapped_column(Boolean, default=False)

    # ── Auditoría ─────────────────────────────────────────────────────────────
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    # ── Relaciones ────────────────────────────────────────────────────────────
    user:  Mapped[User]              = relationship("User")
    picks: Mapped[List[BettingPick]] = relationship("BettingPick", back_populates="slip", cascade="all, delete-orphan")

    def __repr__(self) -> str:
        return f"<BettingSlip(id={self.id}, user={self.user_id}, name={self.name!r})>"


class BettingPick(Base):
    """Selección individual dentro de un boleto de apuestas."""
    __tablename__ = "betting_picks"

    # ── Identidad ─────────────────────────────────────────────────────────────
    id:       Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    slip_id:  Mapped[int] = mapped_column(ForeignKey("betting_slips.id", ondelete="CASCADE"), nullable=False, index=True)
    match_id: Mapped[int] = mapped_column(ForeignKey("matches.id", ondelete="CASCADE"), nullable=False, index=True)

    # ── Pick ──────────────────────────────────────────────────────────────────
    pick_type:        Mapped[str]            = mapped_column(String(30), nullable=False)  # '1X2', 'over_under', 'btts'
    selected_outcome: Mapped[str]            = mapped_column(String(50), nullable=False)  # 'home_win', 'over_2.5'
    estimated_odds:   Mapped[Optional[float]] = mapped_column(Numeric(6, 2))
    suggested_stake:  Mapped[Optional[float]] = mapped_column(Numeric(8, 2))
    actual_odds:      Mapped[Optional[float]] = mapped_column(Numeric(6, 2))

    # ── Estado ────────────────────────────────────────────────────────────────
    status: Mapped[str]            = mapped_column(String(20), default="pending", index=True)  # pending, won, lost, void
    notes:  Mapped[Optional[str]]  = mapped_column(Text)

    # ── Auditoría ─────────────────────────────────────────────────────────────
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    # ── Relaciones ────────────────────────────────────────────────────────────
    slip:  Mapped[BettingSlip] = relationship("BettingSlip", back_populates="picks")
    match: Mapped[Match]       = relationship("Match")

    def __repr__(self) -> str:
        return f"<BettingPick(id={self.id}, {self.pick_type}:{self.selected_outcome}, status={self.status!r})>"
