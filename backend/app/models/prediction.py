# backend/app/models/prediction.py
from datetime import datetime
from typing import Optional, TYPE_CHECKING
from sqlalchemy import String, Integer, ForeignKey, DateTime, Float
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func
from app.database import Base

class Prediction(Base):
    __tablename__ = "predictions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    match_id: Mapped[int] = mapped_column(ForeignKey("matches.id"), nullable=False, unique=True)
    
    home_win_prob: Mapped[float] = mapped_column(Float)
    draw_prob: Mapped[float] = mapped_column(Float)
    away_win_prob: Mapped[float] = mapped_column(Float)
    
    predicted_score_home: Mapped[int] = mapped_column(Integer)
    predicted_score_away: Mapped[int] = mapped_column(Integer)
    
    confidence: Mapped[str] = mapped_column(String(20), default="media")
    confidence_score: Mapped[float] = mapped_column(Float)
    
    pick: Mapped[str] = mapped_column(String(100), nullable=True)
    odds_taken: Mapped[float] = mapped_column(Float, default=1.0)
    ev_value: Mapped[float] = mapped_column(Float, default=0.0)
    stake_unit: Mapped[float] = mapped_column(Float, default=1.0)
    
    ai_reasoning: Mapped[str] = mapped_column(String(5000), nullable=True)
    model_version: Mapped[str] = mapped_column(String(50), default="v1.0.0")
    
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    # Relaciones
    match = relationship("Match", back_populates="prediction")

class PredictionFeature(Base):
    __tablename__ = "prediction_features"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    prediction_id: Mapped[int] = mapped_column(ForeignKey("predictions.id"))
    feature_name: Mapped[str] = mapped_column(String(100))
    feature_value: Mapped[float] = mapped_column(Float)
