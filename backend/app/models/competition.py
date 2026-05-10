"""Modelos de Competición, Temporada y Grupo."""
from __future__ import annotations

from datetime import datetime, date
from typing import TYPE_CHECKING, List, Optional

from sqlalchemy import Boolean, ForeignKey, Integer, String, DateTime, Date
from sqlalchemy.sql import func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base

if TYPE_CHECKING:
    from app.models.country import Country
    from app.models.federation import Federation
    from app.models.match import Match
    from app.models.standing import Standing, DisciplineStanding
    from app.models.player import TopScorer


class Competition(Base):
    __tablename__ = "competitions"

    # ── Identidad ─────────────────────────────────────────────────────────────
    id:          Mapped[int]           = mapped_column(Integer, primary_key=True, index=True)
    external_id: Mapped[Optional[str]] = mapped_column(String(100), unique=True, index=True)

    # ── Datos básicos ─────────────────────────────────────────────────────────
    name:       Mapped[str]           = mapped_column(String(200), index=True)
    short_name: Mapped[Optional[str]] = mapped_column(String(50))
    slug:       Mapped[Optional[str]] = mapped_column(String(200), unique=True, index=True)
    type:       Mapped[str]           = mapped_column(String(50))   # 'league' | 'cup'
    logo_url:   Mapped[Optional[str]] = mapped_column(String(500))
    level:      Mapped[Optional[int]] = mapped_column(Integer)
    is_active:  Mapped[bool]         = mapped_column(Boolean, default=True)
    is_featured: Mapped[bool]       = mapped_column(Boolean, default=False)

    # ── Auditoría ─────────────────────────────────────────────────────────────
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    # ── FK ────────────────────────────────────────────────────────────────────
    country_id:    Mapped[Optional[int]] = mapped_column(ForeignKey("countries.id"))
    federation_id: Mapped[Optional[int]] = mapped_column(ForeignKey("federations.id"))

    # ── Relaciones ────────────────────────────────────────────────────────────
    country:    Mapped[Optional[Country]]    = relationship("Country",    back_populates="competitions")
    federation: Mapped[Optional[Federation]] = relationship("Federation", back_populates="competitions")
    matches:    Mapped[List[Match]]          = relationship("Match",      back_populates="competition")
    standings:  Mapped[List[Standing]]       = relationship("Standing",   back_populates="competition")
    discipline_standings: Mapped[List[DisciplineStanding]] = relationship("DisciplineStanding", back_populates="competition")
    top_scorers: Mapped[List[TopScorer]]     = relationship("TopScorer",  back_populates="competition")

    def __repr__(self) -> str:
        return f"<Competition(id={self.id}, name={self.name!r}, type={self.type!r})>"


class CompetitionSeason(Base):
    __tablename__ = "competition_seasons"

    id:             Mapped[int]  = mapped_column(Integer,  primary_key=True)
    competition_id: Mapped[int]  = mapped_column(ForeignKey("competitions.id"), nullable=False, index=True)
    external_id:    Mapped[Optional[str]] = mapped_column(String(100))
    name:           Mapped[Optional[str]] = mapped_column(String(100))  # "2024/2025"
    year:           Mapped[int]  = mapped_column(Integer)
    start_date:     Mapped[Optional[date]] = mapped_column(Date)
    end_date:       Mapped[Optional[date]] = mapped_column(Date)
    is_current:     Mapped[bool] = mapped_column(Boolean, default=False)
    created_at:     Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    def __repr__(self) -> str:
        return f"<CompetitionSeason(id={self.id}, year={self.year}, current={self.is_current})>"


class CompetitionGroup(Base):
    __tablename__ = "competition_groups"

    id:             Mapped[int] = mapped_column(Integer, primary_key=True)
    season_id:      Mapped[int] = mapped_column(ForeignKey("competition_seasons.id"), nullable=False, index=True)
    name:           Mapped[Optional[str]] = mapped_column(String(100))
    created_at:     Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    def __repr__(self) -> str:
        return f"<CompetitionGroup(id={self.id}, name={self.name!r})>"