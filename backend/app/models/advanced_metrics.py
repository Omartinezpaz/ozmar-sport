from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, JSON, Date, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func
from app.database import Base
from datetime import datetime
from typing import Optional

class PlayerXGStats(Base):
    """Estadísticas avanzadas de xG por jugador en un partido."""
    __tablename__ = "player_xg_stats"
    
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    player_id: Mapped[int] = mapped_column(Integer, index=True) # Referencia externa o interna
    match_id: Mapped[int] = mapped_column(ForeignKey("matches.id", ondelete="CASCADE"), index=True)
    
    xg: Mapped[float] = mapped_column(Float) # Expected Goals
    xg_per_shot: Mapped[Optional[float]] = mapped_column(Float)
    shots_total: Mapped[int] = mapped_column(Integer, default=0)
    shots_on_target: Mapped[int] = mapped_column(Integer, default=0)
    
    minutes_played: Mapped[int] = mapped_column(Integer, default=0)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    
    __table_args__ = (UniqueConstraint('player_id', 'match_id', name='_player_match_xg_uc'),)

class ConfirmedLineup(Base):
    """Alineaciones confirmadas pre-match."""
    __tablename__ = "confirmed_lineups"
    
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    match_id: Mapped[int] = mapped_column(ForeignKey("matches.id", ondelete="CASCADE"), index=True)
    team_id: Mapped[int] = mapped_column(Integer, index=True)
    
    formation: Mapped[Optional[str]] = mapped_column(String(10)) # 4-3-3, etc.
    starting_xi: Mapped[dict] = mapped_column(JSON) # List of players
    substitutes: Mapped[dict] = mapped_column(JSON)
    
    confirmed_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    source: Mapped[str] = mapped_column(String(50))
    
    __table_args__ = (UniqueConstraint('match_id', 'team_id', name='_match_team_lineup_uc'),)

class InjuryReport(Base):
    """Reporte de lesiones y suspensiones."""
    __tablename__ = "injury_reports"
    
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    player_id: Mapped[int] = mapped_column(Integer, index=True)
    team_id: Mapped[int] = mapped_column(Integer, index=True)
    
    injury_type: Mapped[Optional[str]] = mapped_column(String(50))
    status: Mapped[str] = mapped_column(String(20)) # doubtful, out, returning
    expected_return: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True))
    
    reported_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    resolved_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True))
