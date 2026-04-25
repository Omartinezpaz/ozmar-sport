from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, JSON, Text, Boolean
from sqlalchemy.orm import relationship, Mapped, mapped_column
from sqlalchemy.sql import func
from app.database import Base
from datetime import datetime, timezone
from typing import List, Optional

class Quiniela(Base):
    __tablename__ = "quinielas"
    
    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
    season_week: Mapped[int] = mapped_column(Integer, nullable=False)
    status: Mapped[str] = mapped_column(String(20), default="open", index=True) # open, live, settled
    is_public: Mapped[bool] = mapped_column(Boolean, default=True, index=True)
    invite_code: Mapped[Optional[str]] = mapped_column(String(10), unique=True, index=True)
    
    start_date: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True))
    end_date: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True))
    
    prize_pool: Mapped[float] = mapped_column(Float, default=0.0)
    scoring_rules: Mapped[dict] = mapped_column(JSON, default=lambda: {"win": 3, "draw": 1, "exact": 5})
    
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    
    entries = relationship("QuinielaEntry", back_populates="quiniela", cascade="all, delete-orphan")
    matches = relationship("QuinielaMatch", back_populates="quiniela", cascade="all, delete-orphan")

class QuinielaMatch(Base):
    __tablename__ = "quiniela_matches"
    
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    quiniela_id: Mapped[int] = mapped_column(Integer, ForeignKey("quinielas.id", ondelete="CASCADE"))
    match_id: Mapped[int] = mapped_column(Integer, ForeignKey("matches.id", ondelete="CASCADE"))
    
    odds_snapshot: Mapped[Optional[dict]] = mapped_column(JSON) # {home: 2.1, draw: 3.4, away: 3.2}
    order_index: Mapped[int] = mapped_column(Integer, default=0)
    
    quiniela = relationship("Quiniela", back_populates="matches")
    match = relationship("Match", back_populates="quiniela_matches")

class QuinielaEntry(Base):
    __tablename__ = "quiniela_entries"
    
    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    user_id: Mapped[int] = mapped_column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    quiniela_id: Mapped[int] = mapped_column(Integer, ForeignKey("quinielas.id", ondelete="CASCADE"), nullable=False)
    
    picks_json: Mapped[dict] = mapped_column(JSON, nullable=False) # {match_id: '1'|'X'|'2'}
    
    # Anti-cheat & Auditoría
    submission_hash: Mapped[Optional[str]] = mapped_column(String(64))
    ip_address: Mapped[Optional[str]] = mapped_column(String(45))
    user_agent: Mapped[Optional[str]] = mapped_column(String(500))
    
    points: Mapped[int] = mapped_column(Integer, default=0)
    rank: Mapped[Optional[int]] = mapped_column(Integer)
    
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    
    user = relationship("User", back_populates="quiniela_entries")
    quiniela = relationship("Quiniela", back_populates="entries")
