from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Boolean, ARRAY, Text, Numeric
from sqlalchemy.orm import relationship, Mapped, mapped_column
from sqlalchemy.sql import func
from app.database import Base
from datetime import datetime
from typing import Optional, List

class PlayerPerformance(Base):
    __tablename__ = "player_performances"
    
    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    player_id: Mapped[int] = mapped_column(Integer, ForeignKey("players.id", ondelete="CASCADE"), nullable=False, index=True)
    match_id: Mapped[int] = mapped_column(Integer, ForeignKey("matches.id", ondelete="CASCADE"), nullable=False, index=True)
    
    minutes_played: Mapped[Optional[int]] = mapped_column(Integer)
    goals: Mapped[int] = mapped_column(Integer, default=0)
    assists: Mapped[int] = mapped_column(Integer, default=0)
    xg: Mapped[Optional[float]] = mapped_column(Numeric(4,3))
    xa: Mapped[Optional[float]] = mapped_column(Numeric(4,3))
    passes_completed: Mapped[Optional[int]] = mapped_column(Integer)
    passes_attempted: Mapped[Optional[int]] = mapped_column(Integer)
    duels_won: Mapped[Optional[int]] = mapped_column(Integer)
    
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    
    player = relationship("Player")
    match = relationship("Match")

class GoalEvent(Base):
    __tablename__ = "goal_events"
    
    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    match_id: Mapped[int] = mapped_column(Integer, ForeignKey("matches.id", ondelete="CASCADE"), nullable=False, index=True)
    team_id: Mapped[int] = mapped_column(Integer, ForeignKey("teams.id", ondelete="CASCADE"), nullable=False, index=True)
    player_id: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey("players.id", ondelete="SET NULL"))
    
    minute: Mapped[int] = mapped_column(Integer, nullable=False, index=True)
    goal_type: Mapped[Optional[str]] = mapped_column(String(20)) # 'open_play', 'set_piece', 'penalty', 'own_goal'
    is_conceded: Mapped[bool] = mapped_column(Boolean, default=False, index=True) # para análisis de vulnerabilidad
    
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    
    match = relationship("Match")
    team = relationship("Team")
    player = relationship("Player")

class MatchCommentary(Base):
    __tablename__ = "match_commentaries"
    
    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    match_id: Mapped[int] = mapped_column(Integer, ForeignKey("matches.id", ondelete="CASCADE"), nullable=False)
    user_id: Mapped[int] = mapped_column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    
    minute: Mapped[Optional[int]] = mapped_column(Integer)
    content: Mapped[str] = mapped_column(Text, nullable=False)
    sentiment: Mapped[Optional[str]] = mapped_column(String(10)) # positive, negative, neutral
    tags: Mapped[Optional[List[str]]] = mapped_column(ARRAY(String))
    is_public: Mapped[bool] = mapped_column(Boolean, default=False)
    
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    
    match = relationship("Match")
    user = relationship("User")
