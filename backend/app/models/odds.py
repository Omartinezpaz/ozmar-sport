from sqlalchemy import Column, Integer, Float, String, DateTime, ForeignKey, Boolean
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from app.database import Base

class MatchOdds(Base):
    """
    Almacena las cuotas de mercado de diferentes proveedores para un partido.
    """
    __tablename__ = "match_odds"

    id = Column(Integer, primary_key=True, index=True)
    match_id = Column(Integer, ForeignKey("matches.id"), nullable=False)
    provider = Column(String, default="default") # e.g., Bet365, Pinnacle, Average
    
    home_odds = Column(Float, nullable=False)
    draw_odds = Column(Float, nullable=False)
    away_odds = Column(Float, nullable=False)
    
    over_25_odds = Column(Float, nullable=True)
    under_25_odds = Column(Float, nullable=True)
    
    last_updated = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    is_active = Column(Boolean, default=True)

    match = relationship("Match", back_populates="odds")

# Actualizar el modelo Match para incluir la relación
# (Se asume que Match está en match.py)
