# backend/app/models/team.py
"""Modelo de Equipo."""

from __future__ import annotations

from datetime import datetime
from typing import TYPE_CHECKING, List, Optional

from sqlalchemy import String, Integer, ForeignKey, Float, Boolean, DateTime
from sqlalchemy.sql import func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base

if TYPE_CHECKING:
    from app.models.country import Country
    from app.models.user import User
    from app.models.player import TeamSquad


class Team(Base):
    __tablename__ = "teams"

    # ── Identidad ─────────────────────────────────────────────────────────────
    id:          Mapped[int]           = mapped_column(Integer, primary_key=True, index=True)
    external_id: Mapped[Optional[str]] = mapped_column(String(100), unique=True, index=True)

    # ── Datos básicos ─────────────────────────────────────────────────────────
    name:       Mapped[str]           = mapped_column(String(200), index=True)
    short_name: Mapped[Optional[str]] = mapped_column(String(50))
    slug:       Mapped[Optional[str]] = mapped_column(String(200), unique=True, index=True)
    logo_url:   Mapped[Optional[str]] = mapped_column(String(500))
    stadium:    Mapped[Optional[str]] = mapped_column(String(200))
    stadium_capacity: Mapped[Optional[int]] = mapped_column(Integer)
    founded_year: Mapped[Optional[int]] = mapped_column(Integer)
    elo_rating: Mapped[float]         = mapped_column(Float, default=1500.0)
    is_national: Mapped[bool]         = mapped_column(Boolean, default=False)
    is_active:  Mapped[bool]          = mapped_column(Boolean, default=True)

    # ── Auditoría ─────────────────────────────────────────────────────────────
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    # ── FK ────────────────────────────────────────────────────────────────────
    country_id: Mapped[Optional[int]] = mapped_column(ForeignKey("countries.id"), index=True)

    # ── Relaciones ────────────────────────────────────────────────────────────
    country:        Mapped[Optional[Country]] = relationship("Country", back_populates="teams")
    favorite_users: Mapped[List[User]]        = relationship("User",      back_populates="favorite_team")
    squad:          Mapped[List[TeamSquad]]   = relationship("TeamSquad", back_populates="team", cascade="all, delete-orphan")

    def __repr__(self) -> str:
        return f"<Team(id={self.id}, name={self.name!r}, slug={self.slug!r})>"
