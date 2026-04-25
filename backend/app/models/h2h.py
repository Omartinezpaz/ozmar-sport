# backend/app/models/h2h.py
from datetime import datetime
from typing import Optional
from sqlalchemy import Integer, ForeignKey, DateTime, String
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database import Base

class HeadToHead(Base):
    __tablename__ = "head_to_head"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    home_team_id: Mapped[int] = mapped_column(ForeignKey("teams.id"), index=True)
    away_team_id: Mapped[int] = mapped_column(ForeignKey("teams.id"), index=True)
    
    match_date: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    score: Mapped[str] = mapped_column(String(20)) # "2-1"
    winner_id: Mapped[Optional[int]] = mapped_column(ForeignKey("teams.id"))
    
    competition_name: Mapped[Optional[str]] = mapped_column(String(200))
    
    # Relaciones
    home_team = relationship("Team", foreign_keys=[home_team_id])
    away_team = relationship("Team", foreign_keys=[away_team_id])
    winner = relationship("Team", foreign_keys=[winner_id])
