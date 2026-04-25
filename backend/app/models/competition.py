# backend/app/models/competition.py
from typing import List, Optional
from sqlalchemy import String, Integer, ForeignKey, Boolean
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database import Base

class Competition(Base):
    __tablename__ = "competitions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    external_id: Mapped[Optional[str]] = mapped_column(String(100), unique=True, index=True)
    name: Mapped[str] = mapped_column(String(150), index=True)
    slug: Mapped[Optional[str]] = mapped_column(String(150), unique=True, index=True)
    type: Mapped[str] = mapped_column(String(50))  # league, cup
    logo_url: Mapped[Optional[str]] = mapped_column(String(500))
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    
    country_id: Mapped[Optional[int]] = mapped_column(ForeignKey("countries.id"))
    federation_id: Mapped[Optional[int]] = mapped_column(ForeignKey("federations.id"))
    
    # Relaciones
    country = relationship("Country", back_populates="competitions")
    federation = relationship("Federation", back_populates="competitions")
    matches = relationship("Match", back_populates="competition")

class CompetitionSeason(Base):
    __tablename__ = "competition_seasons"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    year: Mapped[int] = mapped_column(Integer)
    is_current: Mapped[bool] = mapped_column(Boolean, default=False)
    competition_id: Mapped[int] = mapped_column(ForeignKey("competitions.id"))

class CompetitionGroup(Base):
    __tablename__ = "competition_groups"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(100))
    competition_id: Mapped[int] = mapped_column(ForeignKey("competitions.id"))