"""Cuotas de mercado por partido y proveedor."""
from __future__ import annotations

from datetime import datetime, timezone
from typing import TYPE_CHECKING, Optional

from sqlalchemy import Boolean, DateTime, Float, ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base

if TYPE_CHECKING:
    from app.models.match import Match


class MatchOdds(Base):
    """
    Almacena las cuotas de mercado de diferentes proveedores para un partido.
    Soporta múltiples fuentes (Bet365, Pinnacle, Average) por match_id.
    """
    __tablename__ = "match_odds"

    # ── Identidad ─────────────────────────────────────────────────────────────
    id:       Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    match_id: Mapped[int] = mapped_column(ForeignKey("matches.id", ondelete="CASCADE"), nullable=False, index=True)
    provider: Mapped[str] = mapped_column(String(50), default="default")

    # ── 1X2 ───────────────────────────────────────────────────────────────────
    home_odds: Mapped[float] = mapped_column(Float, nullable=False)
    draw_odds: Mapped[float] = mapped_column(Float, nullable=False)
    away_odds: Mapped[float] = mapped_column(Float, nullable=False)

    # ── Over/Under 2.5 ───────────────────────────────────────────────────────
    over_25_odds:  Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    under_25_odds: Mapped[Optional[float]] = mapped_column(Float, nullable=True)

    # ── Estado ────────────────────────────────────────────────────────────────
    last_updated: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    is_active:    Mapped[bool]               = mapped_column(Boolean, default=True)

    # ── Relaciones ────────────────────────────────────────────────────────────
    match: Mapped[Match] = relationship("Match", back_populates="odds")

    def __repr__(self) -> str:
        return f"<MatchOdds(match={self.match_id}, provider={self.provider!r}, 1X2=[{self.home_odds}/{self.draw_odds}/{self.away_odds}])>"
