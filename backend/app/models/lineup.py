"""Alineaciones de partidos."""
from __future__ import annotations

from typing import TYPE_CHECKING

from sqlalchemy import Boolean, ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base

if TYPE_CHECKING:
    from app.models.match import Match
    from app.models.player import Player
    from app.models.team import Team


class MatchLineup(Base):
    """Jugador individual en la alineación de un partido."""
    __tablename__ = "match_lineups"

    # ── Identidad ─────────────────────────────────────────────────────────────
    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)

    # ── FK ────────────────────────────────────────────────────────────────────
    match_id:  Mapped[int] = mapped_column(ForeignKey("matches.id", ondelete="CASCADE"), index=True)
    team_id:   Mapped[int] = mapped_column(ForeignKey("teams.id"),  index=True)
    player_id: Mapped[int] = mapped_column(ForeignKey("players.id"), index=True)

    # ── Datos tácticos ────────────────────────────────────────────────────────
    number:      Mapped[int]  = mapped_column(Integer)
    position:    Mapped[str]  = mapped_column(String(50))   # G, D, M, F
    grid:        Mapped[str]  = mapped_column(String(20))   # "1:1" tactical position
    is_starting: Mapped[bool] = mapped_column(Boolean, default=True)
    formation:   Mapped[str]  = mapped_column(String(20))   # e.g. "4-3-3"

    # ── Relaciones ────────────────────────────────────────────────────────────
    match:  Mapped[Match]  = relationship("Match",  back_populates="lineups")
    team:   Mapped[Team]   = relationship("Team")
    player: Mapped[Player] = relationship("Player")

    def __repr__(self) -> str:
        return f"<MatchLineup(match={self.match_id}, player={self.player_id}, pos={self.position!r})>"
