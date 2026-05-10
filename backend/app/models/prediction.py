# backend/app/models/prediction.py
from __future__ import annotations

from datetime import datetime
from typing import TYPE_CHECKING, List, Optional

from sqlalchemy import Boolean, DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func

from app.database import Base

if TYPE_CHECKING:
    from app.models.match import Match
    from app.models.prediction_analysis import PredictionAnalysis


class Prediction(Base):
    __tablename__ = "predictions"

    # ── Identidad ─────────────────────────────────────────────────────────────
    id:       Mapped[int] = mapped_column(Integer, primary_key=True)
    match_id: Mapped[int] = mapped_column(ForeignKey("matches.id", ondelete="CASCADE"), nullable=False, unique=True, index=True)

    # ── Probabilidades ────────────────────────────────────────────────────────
    home_win_prob: Mapped[float] = mapped_column(Float)
    draw_prob:     Mapped[float] = mapped_column(Float)
    away_win_prob: Mapped[float] = mapped_column(Float)
    
    # ── Goles Esperados ───────────────────────────────────────────────────────
    predicted_home_goals: Mapped[float] = mapped_column(Float, nullable=True)
    predicted_away_goals: Mapped[float] = mapped_column(Float, nullable=True)
    
    # ── Marcador ──────────────────────────────────────────────────────────────
    predicted_score_home: Mapped[int] = mapped_column(Integer)
    predicted_score_away: Mapped[int] = mapped_column(Integer)
    
    # ── Mercados Adicionales ──────────────────────────────────────────────────
    over_25_prob:  Mapped[float] = mapped_column(Float, default=0.0)
    under_25_prob: Mapped[float] = mapped_column(Float, default=0.0)
    btts_prob:     Mapped[float] = mapped_column(Float, default=0.0)

    # ── Confianza y Pick ──────────────────────────────────────────────────────
    confidence_score:     Mapped[float] = mapped_column(Float)
    confidence:           Mapped[Optional[str]] = mapped_column(String(20))
    pick:                 Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    odds_taken:           Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    ev_value:             Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    stake_recommendation: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    stake_unit:           Mapped[Optional[float]] = mapped_column(Float, default=1.0)
    was_correct:          Mapped[Optional[bool]]  = mapped_column(Boolean, nullable=True)
    brier_score:          Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    
    # ── Análisis Avanzado (SEO/LLM) ───────────────────────────────────────────
    ai_reasoning:    Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    strategy_notes:  Mapped[Optional[str]] = mapped_column(String(5000), nullable=True)
    lineup_analysis: Mapped[Optional[str]] = mapped_column(String(5000), nullable=True)
    
    # ── Valor y Estrategia ────────────────────────────────────────────────────
    value_bet:     Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    is_value_bet:  Mapped[bool]          = mapped_column(Boolean, default=False)
    is_featured:   Mapped[bool]          = mapped_column(Boolean, default=False)
    model_version: Mapped[str]           = mapped_column(String(50), default="v1.0.0")

    # ── Auditoría ─────────────────────────────────────────────────────────────
    generated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at:   Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    # ── Relaciones ────────────────────────────────────────────────────────────
    match:    Mapped[Match]              = relationship("Match", back_populates="prediction")
    analysis: Mapped[PredictionAnalysis] = relationship("PredictionAnalysis", back_populates="prediction", uselist=False, cascade="all, delete-orphan")
    features: Mapped[List[PredictionFeature]] = relationship("PredictionFeature", back_populates="prediction", cascade="all, delete-orphan")

    def __repr__(self) -> str:
        return f"<Prediction(id={self.id}, match_id={self.match_id}, pick={self.pick})>"


class PredictionFeature(Base):
    __tablename__ = "prediction_features"

    id:            Mapped[int]   = mapped_column(Integer, primary_key=True)
    prediction_id: Mapped[Optional[int]] = mapped_column(ForeignKey("predictions.id", ondelete="CASCADE"), index=True)
    match_id:      Mapped[int]   = mapped_column(ForeignKey("matches.id"), nullable=False, index=True)
    feature_data:  Mapped[dict]  = mapped_column(JSONB, nullable=False)
    created_at:    Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    # ── Relaciones ────────────────────────────────────────────────────────────
    prediction: Mapped[Optional[Prediction]] = relationship("Prediction", back_populates="features")

    def __repr__(self) -> str:
        return f"<PredictionFeature(match_id={self.match_id})>"
