"""Modelo de análisis enriquecido asociado a una predicción."""
from __future__ import annotations

from datetime import datetime
from typing import TYPE_CHECKING, Any, Dict, List, Optional

from sqlalchemy import DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func

from app.database import Base

if TYPE_CHECKING:
    from app.models.prediction import Prediction

# ─── Tipos de conveniencia (documentan la forma del JSONB) ────────────────────

KeyFactor = Dict[str, Any]            # {label: str, impact: float, direction: str}
ConfBreakdown = Dict[str, float]      # {model: float, context: float, combined: float}
DixonColesData = Dict[str, Any]       # {lambda_home, lambda_away, matrix}
XGEvent = Dict[str, Any]              # {minute: int, home_xg: float, away_xg: float, event: str}
NarrativeData = Dict[str, Any]        # {headline, summary, key_factors, risk_warning}


class PredictionAnalysis(Base):
    """
    Análisis enriquecido de una predicción: factores clave, desglose de
    confianza, datos de Dixon-Coles, timeline xG y narrativa generada por LLM.

    Relación 1-a-1 con Prediction (unique FK con CASCADE delete).
    """
    __tablename__ = "prediction_analyses"

    # ── Identidad ─────────────────────────────────────────────────────────────
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    prediction_id: Mapped[int] = mapped_column(
        ForeignKey("predictions.id", ondelete="CASCADE"),
        unique=True, nullable=False, index=True,
    )

    # ── Análisis estructurado ─────────────────────────────────────────────────
    summary:              Mapped[str]               = mapped_column(Text,  nullable=False)
    key_factors:          Mapped[List[KeyFactor]]   = mapped_column(JSONB, nullable=False)
    confidence_breakdown: Mapped[ConfBreakdown]     = mapped_column(JSONB, nullable=False)

    # ── Datos de motores ──────────────────────────────────────────────────────
    dixon_coles: Mapped[Optional[DixonColesData]]  = mapped_column(JSONB, nullable=True)
    xg_timeline: Mapped[Optional[List[XGEvent]]]   = mapped_column(JSONB, nullable=True)
    narrative:   Mapped[Optional[NarrativeData]]   = mapped_column(JSONB, nullable=True)

    # ── Metadatos ─────────────────────────────────────────────────────────────
    technical_notes: Mapped[Optional[str]] = mapped_column(Text,       nullable=True)
    model_version:   Mapped[str]           = mapped_column(String(50), default="dixon-coles-v3.2")

    # ── Auditoría ─────────────────────────────────────────────────────────────
    generated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(),
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now(),
    )

    # ── Relaciones ────────────────────────────────────────────────────────────
    prediction: Mapped[Prediction] = relationship("Prediction", back_populates="analysis")

    # ── Propiedades ───────────────────────────────────────────────────────────

    @property
    def combined_confidence(self) -> float:
        """Confianza combinada según el desglose del modelo."""
        return self.confidence_breakdown.get("combined", 0.0)

    @property
    def top_factors(self) -> List[KeyFactor]:
        """Factores clave ordenados por impacto absoluto descendente."""
        return sorted(
            self.key_factors,
            key=lambda f: abs(f.get("impact", 0.0)),
            reverse=True,
        )

    def __repr__(self) -> str:
        return (
            f"<PredictionAnalysis("
            f"id={self.id}, "
            f"prediction_id={self.prediction_id}, "
            f"version={self.model_version!r}"
            f")>"
        )
