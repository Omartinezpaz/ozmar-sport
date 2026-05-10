"""Configuración de bankroll y estrategia de staking por usuario."""
from __future__ import annotations

from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import DateTime, ForeignKey, Numeric, String
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func

from app.database import Base

if TYPE_CHECKING:
    from app.models.user import User


class UserBankrollSettings(Base):
    """
    Estrategia de gestión de bankroll por usuario: tamaño de bankroll,
    fracción de Kelly y límites de stake.
    """
    __tablename__ = "user_bankroll_settings"

    # ── PK (1-a-1 con User) ──────────────────────────────────────────────────
    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), primary_key=True,
    )

    # ── Configuración ─────────────────────────────────────────────────────────
    total_bankroll:  Mapped[float] = mapped_column(Numeric(12, 2), default=100.00)
    k_strategy:      Mapped[str]   = mapped_column(String(20), default="moderate_50")  # conservative_25 | moderate_50 | aggressive_75 | full_100
    max_stake_pct:   Mapped[float] = mapped_column(Numeric(4, 2), default=5.00)
    min_stake_units: Mapped[float] = mapped_column(Numeric(8, 2), default=1.00)

    # ── Auditoría ─────────────────────────────────────────────────────────────
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now(),
    )

    # ── Relaciones ────────────────────────────────────────────────────────────
    user: Mapped[User] = relationship("User", back_populates="bankroll_settings")

    def __repr__(self) -> str:
        return f"<UserBankrollSettings(user={self.user_id}, bankroll={self.total_bankroll}, strategy={self.k_strategy!r})>"
