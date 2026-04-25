from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, JSON, Numeric, Boolean
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func
from app.database import Base
from datetime import datetime
from typing import Optional

class ValueBetScan(Base):
    __tablename__ = "value_bet_scans"
    
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    scan_timestamp: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    
    total_predictions_checked: Mapped[int] = mapped_column(Integer, default=0)
    value_bets_found: Mapped[int] = mapped_column(Integer, default=0)
    alerts_sent: Mapped[int] = mapped_column(Integer, default=0)
    
    avg_ev: Mapped[float] = mapped_column(Float, default=0.0)
    execution_time_ms: Mapped[int] = mapped_column(Integer, default=0)

class DetectedValueBet(Base):
    __tablename__ = "detected_value_bets"
    
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    scan_id: Mapped[int] = mapped_column(ForeignKey("value_bet_scans.id", ondelete="CASCADE"), index=True)
    
    match_id: Mapped[Optional[int]] = mapped_column(ForeignKey("matches.id", ondelete="CASCADE"), index=True, nullable=True)
    prediction_id: Mapped[Optional[int]] = mapped_column(ForeignKey("predictions.id", ondelete="CASCADE"), index=True, nullable=True)
    
    match_name: Mapped[Optional[str]] = mapped_column(String(200)) # "Real Madrid vs Barcelona"
    league: Mapped[Optional[str]] = mapped_column(String(100)) # "La Liga"
    
    market_type: Mapped[str] = mapped_column(String(30)) # 1X2, btts, over_under
    selected_outcome: Mapped[str] = mapped_column(String(50))
    
    ia_probability: Mapped[float] = mapped_column(Float) # 0.796
    market_odds: Mapped[float] = mapped_column(Float) # 1.45
    calculated_ev: Mapped[float] = mapped_column(Float) # 0.154
    
    liquidity_score: Mapped[float] = mapped_column(Float, default=1.0)
    lineup_confirmed: Mapped[bool] = mapped_column(Boolean, default=False)
    status: Mapped[str] = mapped_column(String(20), default="pending") # pending, alerted, expired, settled
    
    kickoff: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    
    match = relationship("Match")
    prediction = relationship("Prediction")
