# backend/app/models/event.py
"""Modelo de Eventos de Partido."""

from __future__ import annotations

from typing import TYPE_CHECKING, Optional

from sqlalchemy import String, Integer, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base

if TYPE_CHECKING:
    from app.models.match import Match
    from app.models.team import Team
    from app.models.player import Player


class MatchEvent(Base):
    __tablename__ = "match_events"

    # ── Identidad ─────────────────────────────────────────────────────────────
    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)

    # ── FK ────────────────────────────────────────────────────────────────────
    match_id:         Mapped[int]           = mapped_column(ForeignKey("matches.id"), nullable=False, index=True)
    team_id:          Mapped[int]           = mapped_column(ForeignKey("teams.id"),   nullable=False, index=True)
    player_id:        Mapped[Optional[int]] = mapped_column(ForeignKey("players.id"), index=True)
    assist_player_id: Mapped[Optional[int]] = mapped_column(ForeignKey("players.id"), index=True)
    
    # ── Datos del evento ──────────────────────────────────────────────────────
    minute:       Mapped[int]           = mapped_column(Integer, nullable=False)
    extra_minute: Mapped[Optional[int]] = mapped_column(Integer)
    type:         Mapped[str]           = mapped_column(String(50))  # goal, card, substitution
    detail:       Mapped[Optional[str]] = mapped_column(String(100)) # yellow card, normal goal
    comments:     Mapped[Optional[str]] = mapped_column(String(255))

    # ── Relaciones ────────────────────────────────────────────────────────────
    match:         Mapped[Match]          = relationship("Match", back_populates="events")
    team:          Mapped[Team]           = relationship("Team")
    player:        Mapped[Optional[Player]] = relationship("Player", foreign_keys=[player_id])
    assist_player: Mapped[Optional[Player]] = relationship("Player", foreign_keys=[assist_player_id])

    def __repr__(self) -> str:
        return f"<MatchEvent(id={self.id}, match={self.match_id}, min={self.minute}, type={self.type!r})>"
