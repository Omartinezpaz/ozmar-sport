# backend/app/models/team.py
from typing import List, Optional
from sqlalchemy import String, Integer, ForeignKey, Float
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database import Base

class Team(Base):
    __tablename__ = "teams"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    external_id: Mapped[Optional[str]] = mapped_column(String(100), unique=True, index=True)
    name: Mapped[str] = mapped_column(String(150), index=True)
    short_name: Mapped[Optional[str]] = mapped_column(String(50))
    slug: Mapped[Optional[str]] = mapped_column(String(150), unique=True, index=True)
    logo_url: Mapped[Optional[str]] = mapped_column(String(500))
    elo_rating: Mapped[float] = mapped_column(Float, default=1500.0)
    
    country_id: Mapped[Optional[int]] = mapped_column(ForeignKey("countries.id"))
    
    # Relaciones
    country = relationship("Country", back_populates="teams")
    favorite_users = relationship("User", back_populates="favorite_team")
