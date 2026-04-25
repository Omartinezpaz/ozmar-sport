from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, Float, JSON, Text
from sqlalchemy.orm import relationship, Mapped, mapped_column
from sqlalchemy.sql import func
from app.database import Base
from datetime import datetime, timezone
from typing import Optional, List

class UserBadge(Base):
    __tablename__ = "user_badges"
    
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    badge_type: Mapped[str] = mapped_column(String(50), nullable=False) # streak_5w, roi_top10, etc.
    earned_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    
    user = relationship("User", back_populates="badges")

class LeaderboardSnapshot(Base):
    """Instantánea diaria/semanal para gráficos de evolución."""
    __tablename__ = "leaderboard_snapshots"
    
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    period: Mapped[str] = mapped_column(String(20)) # daily, weekly
    rank: Mapped[int] = mapped_column(Integer)
    points: Mapped[float] = mapped_column(Float)
    roi: Mapped[float] = mapped_column(Float)
    accuracy: Mapped[float] = mapped_column(Float)
    
    captured_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

# Nota: UserPublicProfile se integrará directamente en el modelo User para simplicidad,
# o se puede usar una tabla separada si crece mucho. Por ahora añadiremos campos a User.
