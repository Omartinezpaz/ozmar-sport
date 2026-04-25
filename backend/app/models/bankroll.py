from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Numeric
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func
from app.database import Base
from datetime import datetime

class UserBankrollSettings(Base):
    """Configuración de bankroll y estrategia de staking por usuario."""
    __tablename__ = "user_bankroll_settings"
    
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    total_bankroll: Mapped[float] = mapped_column(Numeric(12, 2), default=100.00)
    
    # Estrategia: conservative_25, moderate_50, aggressive_75, full_100
    k_strategy: Mapped[str] = mapped_column(String(20), default="moderate_50")
    
    max_stake_pct: Mapped[float] = mapped_column(Numeric(4, 2), default=5.00)
    min_stake_units: Mapped[float] = mapped_column(Numeric(8, 2), default=1.00)
    
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    
    user = relationship("User", back_populates="bankroll_settings")

# Nota: En User model deberíamos añadir:
# bankroll_settings = relationship("UserBankrollSettings", back_populates="user", uselist=False)
