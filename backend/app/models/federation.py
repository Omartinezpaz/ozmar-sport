# backend/app/models/federation.py
"""Modelo de Federación."""

from __future__ import annotations

from datetime import datetime
from typing import TYPE_CHECKING, List, Optional

from sqlalchemy import String, Integer, ForeignKey, DateTime
from sqlalchemy.sql import func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base

if TYPE_CHECKING:
    from app.models.country import Country
    from app.models.competition import Competition


class Federation(Base):
    __tablename__ = "federations"

    # ── Identidad ─────────────────────────────────────────────────────────────
    id:          Mapped[int]           = mapped_column(Integer, primary_key=True)
    external_id: Mapped[Optional[str]] = mapped_column(String(20), unique=True, index=True)

    # ── Datos básicos ─────────────────────────────────────────────────────────
    name:       Mapped[str]           = mapped_column(String(200), nullable=False)
    short_name: Mapped[Optional[str]] = mapped_column(String(20))
    logo_url:   Mapped[Optional[str]] = mapped_column(String(500))
    type:       Mapped[Optional[str]] = mapped_column(String(50))  # world, continental, national

    # ── Auditoría ─────────────────────────────────────────────────────────────
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    # ── FK ────────────────────────────────────────────────────────────────────
    country_id: Mapped[Optional[int]] = mapped_column(ForeignKey("countries.id"), index=True)

    # ── Relaciones ────────────────────────────────────────────────────────────
    country:      Mapped[Optional[Country]]    = relationship("Country")
    competitions: Mapped[List[Competition]] = relationship("Competition", back_populates="federation")

    def __repr__(self) -> str:
        return f"<Federation(id={self.id}, name={self.name!r}, short_name={self.short_name!r})>"
