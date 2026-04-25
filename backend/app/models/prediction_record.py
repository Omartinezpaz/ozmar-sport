# backend/app/models/prediction_record.py
from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey, Index
from sqlalchemy.orm import relationship
from app.database import Base
from datetime import datetime, timezone

class PredictionRecord(Base):
    __tablename__ = "prediction_records"
    __table_args__ = (
        Index("idx_record_settled_at", "settled_at"),
        Index("idx_record_match_id", "match_id"),
        Index("idx_record_is_win_odds", "is_win", "odds_taken"),
        Index("idx_record_analytics_roi", "settled_at", "is_win", "profit_loss"),
    )

    id = Column(Integer, primary_key=True, index=True)
    match_id = Column(Integer, ForeignKey("matches.id", ondelete="CASCADE"), nullable=False)
    predicted_outcome = Column(String(50), nullable=False, comment="home/draw/away o score exacto")
    actual_outcome = Column(String(50), nullable=False)
    ev_at_prediction = Column(Float, nullable=False)
    odds_taken = Column(Float, nullable=False)
    is_win = Column(Boolean, nullable=False)
    profit_loss = Column(Float, nullable=False, comment="Stake unitario: (odds-1) si gana, -1 si pierde")
    
    brier_score = Column(Float, nullable=True, comment="Métrica de precisión probabilística")
    calibration_error = Column(Float, nullable=True, comment="|confianza - accuracy_real|")
    
    settled_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    match = relationship("Match", back_populates="prediction_records")
