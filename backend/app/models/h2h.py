"""Historial de enfrentamientos directos entre equipos."""
from __future__ import annotations

from datetime import datetime
from typing import TYPE_CHECKING, Optional

from sqlalchemy import DateTime, ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base

if TYPE_CHECKING:
    from app.models.team import Team


class HeadToHead(Base):
    """Registro de un enfrentamiento directo (H2H) entre dos equipos."""
    __tablename__ = "head_to_head"

    # ── Identidad ─────────────────────────────────────────────────────────────
    id: Mapped[int] = mapped_column(Integer, primary_key=True)

    # ── Equipos ───────────────────────────────────────────────────────────────
    home_team_id: Mapped[int]           = mapped_column(ForeignKey("teams.id"), index=True)
    away_team_id: Mapped[int]           = mapped_column(ForeignKey("teams.id"), index=True)
    winner_id:    Mapped[Optional[int]] = mapped_column(ForeignKey("teams.id"))

    # ── Datos del partido ─────────────────────────────────────────────────────
    match_date:       Mapped[datetime]       = mapped_column(DateTime(timezone=True))
    score:            Mapped[str]            = mapped_column(String(20))  # "2-1"
    competition_name: Mapped[Optional[str]]  = mapped_column(String(200))

    # ── Relaciones ────────────────────────────────────────────────────────────
    home_team: Mapped[Team]          = relationship("Team", foreign_keys=[home_team_id])
    away_team: Mapped[Team]          = relationship("Team", foreign_keys=[away_team_id])
    winner:    Mapped[Optional[Team]] = relationship("Team", foreign_keys=[winner_id])

    def __repr__(self) -> str:
        return f"<HeadToHead(id={self.id}, {self.score}, date={self.match_date})>"
