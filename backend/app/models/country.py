# backend/app/models/country.py
"""Modelo de País."""

from __future__ import annotations

from datetime import datetime
from typing import TYPE_CHECKING, List, Optional

from sqlalchemy import String, Integer, DateTime
from sqlalchemy.sql import func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base

if TYPE_CHECKING:
    from app.models.user import User
    from app.models.competition import Competition
    from app.models.team import Team


class Country(Base):
    __tablename__ = "countries"

    # ── Identidad ─────────────────────────────────────────────────────────────
    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    external_id: Mapped[Optional[str]] = mapped_column(String(50), unique=True, index=True)

    # ── Datos básicos ─────────────────────────────────────────────────────────
    name:     Mapped[str]           = mapped_column(String(100), unique=True, index=True)
    code:     Mapped[Optional[str]] = mapped_column(String(3),   unique=True, index=True)  # ISO 3166-1 alpha-3
    code2:    Mapped[Optional[str]] = mapped_column(String(2))
    flag_url: Mapped[Optional[str]] = mapped_column(String(500))
    continent: Mapped[Optional[str]] = mapped_column(String(50))

    # ── Auditoría ─────────────────────────────────────────────────────────────
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    # ── Relaciones ────────────────────────────────────────────────────────────
    users:        Mapped[List[User]]        = relationship("User",        back_populates="country")
    competitions: Mapped[List[Competition]] = relationship("Competition", back_populates="country")
    teams:        Mapped[List[Team]]        = relationship("Team",        back_populates="country")

    def __repr__(self) -> str:
        return f"<Country(id={self.id}, name={self.name!r}, code={self.code!r})>"
