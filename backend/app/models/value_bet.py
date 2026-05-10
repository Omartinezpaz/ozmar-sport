"""Escaneos de value bets y detecciones individuales."""
from __future__ import annotations

from datetime import datetime
from typing import TYPE_CHECKING, Optional

from sqlalchemy import Boolean, DateTime, Float, ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func

from app.database import Base

if TYPE_CHECKING:
    from app.models.match import Match
    from app.models.prediction import Prediction


class ValueBetScan(Base):
    """Ejecución de un escaneo de value bets."""
    __tablename__ = "value_bet_scans"

    id:              Mapped[int]      = mapped_column(Integer, primary_key=True)
    scan_timestamp:  Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    total_predictions_checked: Mapped[int] = mapped_column(Integer, default=0)
    value_bets_found: Mapped[int]    = mapped_column(Integer, default=0)
    alerts_sent:      Mapped[int]    = mapped_column(Integer, default=0)
    avg_ev:           Mapped[float]  = mapped_column(Float, default=0.0)
    execution_time_ms: Mapped[int]   = mapped_column(Integer, default=0)

    def __repr__(self) -> str:
        return f"<ValueBetScan(id={self.id}, found={self.value_bets_found}, avg_ev={self.avg_ev:.3f})>"


class DetectedValueBet(Base):
    """Value bet individual detectada en un escaneo."""
    __tablename__ = "detected_value_bets"

    id:            Mapped[int]           = mapped_column(Integer, primary_key=True)
    scan_id:       Mapped[int]           = mapped_column(ForeignKey("value_bet_scans.id", ondelete="CASCADE"), index=True)
    match_id:      Mapped[Optional[int]] = mapped_column(ForeignKey("matches.id", ondelete="CASCADE"), index=True)
    prediction_id: Mapped[Optional[int]] = mapped_column(ForeignKey("predictions.id", ondelete="CASCADE"), index=True)

    match_name:       Mapped[Optional[str]] = mapped_column(String(200))
    league:           Mapped[Optional[str]] = mapped_column(String(100))
    market_type:      Mapped[str]           = mapped_column(String(30))   # 1X2, btts, over_under
    selected_outcome: Mapped[str]           = mapped_column(String(50))
    ia_probability:   Mapped[float]         = mapped_column(Float)
    market_odds:      Mapped[float]         = mapped_column(Float)
    calculated_ev:    Mapped[float]         = mapped_column(Float)
    liquidity_score:  Mapped[float]         = mapped_column(Float, default=1.0)
    lineup_confirmed: Mapped[bool]          = mapped_column(Boolean, default=False)
    status:           Mapped[str]           = mapped_column(String(20), default="pending", index=True)

    kickoff:    Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True))
    created_at: Mapped[datetime]           = mapped_column(DateTime(timezone=True), server_default=func.now())

    # ── Relaciones ────────────────────────────────────────────────────────────
    match:      Mapped[Optional[Match]]      = relationship("Match")
    prediction: Mapped[Optional[Prediction]] = relationship("Prediction")

    def __repr__(self) -> str:
        return f"<DetectedValueBet(match={self.match_name!r}, ev={self.calculated_ev:+.3f}, status={self.status!r})>"
