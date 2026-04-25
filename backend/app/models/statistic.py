# backend/app/models/statistic.py
from datetime import datetime
from typing import Optional
from sqlalchemy import String, Integer, ForeignKey, Float, DateTime
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func
from app.database import Base

class MatchStatistic(Base):
    __tablename__ = "match_statistics"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    match_id: Mapped[int] = mapped_column(ForeignKey("matches.id"))
    team_id: Mapped[int] = mapped_column(ForeignKey("teams.id"))
    
    category: Mapped[str] = mapped_column(String(100))  # possession, shots, fouls, etc.
    value: Mapped[str] = mapped_column(String(50))
    
    # Algunos campos de utilidad para analítica rápida
    possession_percent: Mapped[Optional[int]] = mapped_column(Integer)
    shots_total: Mapped[Optional[int]] = mapped_column(Integer)
    shots_on_goal: Mapped[Optional[int]] = mapped_column(Integer)
    expected_goals: Mapped[Optional[float]] = mapped_column(Float) # xG
    
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    # Relaciones
    match = relationship("Match", back_populates="statistics")
    team = relationship("Team")
