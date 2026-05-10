# backend/app/models/standing.py
"""Modelos de Clasificación (Standings)."""

from __future__ import annotations

from typing import TYPE_CHECKING, Optional

from sqlalchemy import String, Integer, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base

if TYPE_CHECKING:
    from app.models.competition import Competition
    from app.models.team import Team


class Standing(Base):
    __tablename__ = "standings"

    # ── Identidad ─────────────────────────────────────────────────────────────
    id: Mapped[int] = mapped_column(Integer, primary_key=True)

    # ── FK ────────────────────────────────────────────────────────────────────
    competition_id: Mapped[int] = mapped_column(ForeignKey("competitions.id"), nullable=False, index=True)
    team_id:        Mapped[int] = mapped_column(ForeignKey("teams.id"),        nullable=False, index=True)
    
    # ── Estadísticas ──────────────────────────────────────────────────────────
    rank:          Mapped[int] = mapped_column(Integer, nullable=False)
    points:        Mapped[int] = mapped_column(Integer, default=0)
    played:        Mapped[int] = mapped_column(Integer, default=0)
    win:           Mapped[int] = mapped_column(Integer, default=0)
    draw:          Mapped[int] = mapped_column(Integer, default=0)
    lose:          Mapped[int] = mapped_column(Integer, default=0)
    goals_for:     Mapped[int] = mapped_column(Integer, default=0)
    goals_against: Mapped[int] = mapped_column(Integer, default=0)

    # ── Relaciones ────────────────────────────────────────────────────────────
    team:        Mapped[Team]        = relationship("Team")
    competition: Mapped[Competition] = relationship("Competition", back_populates="standings")

    def __repr__(self) -> str:
        return f"<Standing(id={self.id}, team={self.team_id}, rank={self.rank}, points={self.points})>"


class DisciplineStanding(Base):
    __tablename__ = "discipline_standings"

    # ── Identidad ─────────────────────────────────────────────────────────────
    id: Mapped[int] = mapped_column(Integer, primary_key=True)

    # ── FK ────────────────────────────────────────────────────────────────────
    competition_id: Mapped[int] = mapped_column(ForeignKey("competitions.id"), nullable=False, index=True)
    team_id:        Mapped[int] = mapped_column(ForeignKey("teams.id"),        nullable=False, index=True)
    
    # ── Estadísticas ──────────────────────────────────────────────────────────
    yellow_cards: Mapped[int] = mapped_column(Integer, default=0)
    red_cards:    Mapped[int] = mapped_column(Integer, default=0)
    fouls:        Mapped[int] = mapped_column(Integer, default=0)

    # ── Relaciones ────────────────────────────────────────────────────────────
    team:        Mapped[Team]        = relationship("Team")
    competition: Mapped[Competition] = relationship("Competition", back_populates="discipline_standings")

    def __repr__(self) -> str:
        return f"<DisciplineStanding(id={self.id}, team={self.team_id}, yellow={self.yellow_cards}, red={self.red_cards})>"
