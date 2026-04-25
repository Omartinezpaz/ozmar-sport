from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Boolean, Text, Numeric
from sqlalchemy.orm import relationship, Mapped, mapped_column
from sqlalchemy.sql import func
from app.database import Base
from datetime import datetime
from typing import Optional

class BettingSlip(Base):
    """Boleto de apuestas personal para gestión de bankroll"""
    __tablename__ = "betting_slips"
    
    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    user_id: Mapped[int] = mapped_column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text)
    is_public: Mapped[bool] = mapped_column(Boolean, default=False)
    
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    
    user = relationship("User")
    picks = relationship("BettingPick", back_populates="slip", cascade="all, delete-orphan")

class BettingPick(Base):
    """Selección individual dentro de un boleto de apuestas"""
    __tablename__ = "betting_picks"
    
    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    slip_id: Mapped[int] = mapped_column(Integer, ForeignKey("betting_slips.id", ondelete="CASCADE"), nullable=False, index=True)
    match_id: Mapped[int] = mapped_column(Integer, ForeignKey("matches.id", ondelete="CASCADE"), nullable=False)
    
    pick_type: Mapped[str] = mapped_column(String(30), nullable=False) # '1X2', 'over_under', 'btts'
    selected_outcome: Mapped[str] = mapped_column(String(50), nullable=False) # 'home_win', 'over_2.5'
    
    estimated_odds: Mapped[Optional[float]] = mapped_column(Numeric(6,2))
    suggested_stake: Mapped[Optional[float]] = mapped_column(Numeric(8,2)) # unidades de bankroll
    actual_odds: Mapped[Optional[float]] = mapped_column(Numeric(6,2))
    
    status: Mapped[str] = mapped_column(String(20), default='pending', index=True) # pending, won, lost, void
    notes: Mapped[Optional[str]] = mapped_column(Text)
    
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    
    slip = relationship("BettingSlip", back_populates="picks")
    match = relationship("Match")
