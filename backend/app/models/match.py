# backend/app/models/match.py
"""Modelo de Partidos con relaciones completas"""
from datetime import datetime
from typing import Optional, List
from sqlalchemy import String, Integer, ForeignKey, DateTime, Float
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func

from app.database import Base

class Match(Base):
    __tablename__ = "matches"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    external_id: Mapped[Optional[str]] = mapped_column(String(100), unique=True, index=True)
    
    competition_id: Mapped[int] = mapped_column(ForeignKey("competitions.id"), nullable=False, index=True)
    season_id: Mapped[Optional[int]] = mapped_column(ForeignKey("competition_seasons.id"), index=True)
    group_id: Mapped[Optional[int]] = mapped_column(ForeignKey("competition_groups.id"))
    
    home_team_id: Mapped[int] = mapped_column(ForeignKey("teams.id"), nullable=False, index=True)
    away_team_id: Mapped[int] = mapped_column(ForeignKey("teams.id"), nullable=False, index=True)
    
    scheduled_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, index=True)
    status: Mapped[str] = mapped_column(String(30), default="scheduled", index=True)
    minute: Mapped[Optional[int]] = mapped_column(Integer)
    
    score_home: Mapped[Optional[int]] = mapped_column(Integer)
    score_away: Mapped[Optional[int]] = mapped_column(Integer)
    
    home_xg: Mapped[Optional[float]] = mapped_column(Float)
    away_xg: Mapped[Optional[float]] = mapped_column(Float)
    
    venue: Mapped[Optional[str]] = mapped_column(String(200))
    raw_competition_name: Mapped[Optional[str]] = mapped_column(String(255))
    
    raw_data: Mapped[Optional[dict]] = mapped_column(JSONB)
    last_synced_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True))
    
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    
    # Relaciones
    competition = relationship("Competition", back_populates="matches")
    home_team = relationship("Team", foreign_keys=[home_team_id])
    away_team = relationship("Team", foreign_keys=[away_team_id])
    
    events = relationship("MatchEvent", back_populates="match", cascade="all, delete-orphan")
    statistics = relationship("MatchStatistic", back_populates="match", cascade="all, delete-orphan")
    lineups = relationship("MatchLineup", back_populates="match", cascade="all, delete-orphan")
    prediction = relationship("Prediction", back_populates="match", uselist=False)
    odds = relationship("MatchOdds", back_populates="match", cascade="all, delete-orphan")
    quiniela_matches = relationship("QuinielaMatch", back_populates="match", cascade="all, delete-orphan")
    prediction_records = relationship("PredictionRecord", back_populates="match", cascade="all, delete-orphan")

    def __repr__(self) -> str:
        return f"<Match(id={self.id}, vs='{self.home_team_id} x {self.away_team_id}')>"

    @property
    def result(self) -> Optional[str]:
        """Retorna '1', 'X' o '2' basado en el marcador actual."""
        if self.score_home is None or self.score_away is None:
            return None
        if self.score_home > self.score_away:
            return "1"
        if self.score_home < self.score_away:
            return "2"
        return "X"