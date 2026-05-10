"""Registro histórico de predicciones liquidadas para análisis de ROI."""
from __future__ import annotations

from datetime import datetime, timezone
from typing import TYPE_CHECKING, Optional

from sqlalchemy import Boolean, DateTime, Float, ForeignKey, Index, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base

if TYPE_CHECKING:
    from app.models.match import Match


class PredictionRecord(Base):
    """
    Resultado verificado de una predicción: almacena el outcome real,
    el P&L unitario y las métricas de calibración para auditoría del modelo.
    """
    __tablename__ = "prediction_records"
    __table_args__ = (
        Index("idx_record_settled_at", "settled_at"),
        Index("idx_record_match_id", "match_id"),
        Index("idx_record_is_win_odds", "is_win", "odds_taken"),
        Index("idx_record_analytics_roi", "settled_at", "is_win", "profit_loss"),
    )

    # ── Identidad ─────────────────────────────────────────────────────────────
    id:       Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    match_id: Mapped[int] = mapped_column(ForeignKey("matches.id", ondelete="CASCADE"), nullable=False)

    # ── Resultado ─────────────────────────────────────────────────────────────
    predicted_outcome: Mapped[str]   = mapped_column(String(50), nullable=False, comment="home/draw/away o score exacto")
    actual_outcome:    Mapped[str]   = mapped_column(String(50), nullable=False)
    ev_at_prediction:  Mapped[float] = mapped_column(Float, nullable=False)
    odds_taken:        Mapped[float] = mapped_column(Float, nullable=False)
    is_win:            Mapped[bool]  = mapped_column(Boolean, nullable=False)
    profit_loss:       Mapped[float] = mapped_column(Float, nullable=False, comment="Stake unitario: (odds-1) si gana, -1 si pierde")

    # ── Métricas de calibración ───────────────────────────────────────────────
    brier_score:       Mapped[Optional[float]] = mapped_column(Float, nullable=True, comment="Métrica de precisión probabilística")
    calibration_error: Mapped[Optional[float]] = mapped_column(Float, nullable=True, comment="|confianza - accuracy_real|")

    # ── Auditoría ─────────────────────────────────────────────────────────────
    settled_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    created_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    # ── Relaciones ────────────────────────────────────────────────────────────
    match: Mapped[Match] = relationship("Match", back_populates="prediction_records")

    def __repr__(self) -> str:
        outcome = "W" if self.is_win else "L"
        return f"<PredictionRecord(id={self.id}, match={self.match_id}, {outcome}, pnl={self.profit_loss:+.2f})>"
