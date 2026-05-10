"""Métricas avanzadas: xG, alineaciones confirmadas y reportes de lesiones."""
from __future__ import annotations

from datetime import datetime
from typing import TYPE_CHECKING, Optional

from sqlalchemy import DateTime, Float, ForeignKey, Integer, String, UniqueConstraint
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column
from sqlalchemy.sql import func

from app.database import Base


class PlayerXGStats(Base):
    """Estadísticas avanzadas de xG por jugador en un partido."""
    __tablename__ = "player_xg_stats"
    __table_args__ = (UniqueConstraint("player_id", "match_id", name="_player_match_xg_uc"),)

    id:              Mapped[int]           = mapped_column(Integer, primary_key=True)
    player_id:       Mapped[int]           = mapped_column(Integer, index=True)
    match_id:        Mapped[int]           = mapped_column(ForeignKey("matches.id", ondelete="CASCADE"), index=True)
    xg:              Mapped[float]         = mapped_column(Float)
    xg_per_shot:     Mapped[Optional[float]] = mapped_column(Float)
    shots_total:     Mapped[int]           = mapped_column(Integer, default=0)
    shots_on_target: Mapped[int]           = mapped_column(Integer, default=0)
    minutes_played:  Mapped[int]           = mapped_column(Integer, default=0)
    created_at:      Mapped[datetime]      = mapped_column(DateTime(timezone=True), server_default=func.now())

    def __repr__(self) -> str:
        return f"<PlayerXGStats(player={self.player_id}, match={self.match_id}, xg={self.xg:.2f})>"


class ConfirmedLineup(Base):
    """Alineaciones confirmadas pre-match."""
    __tablename__ = "confirmed_lineups"
    __table_args__ = (UniqueConstraint("match_id", "team_id", name="_match_team_lineup_uc"),)

    id:          Mapped[int]           = mapped_column(Integer, primary_key=True)
    match_id:    Mapped[int]           = mapped_column(ForeignKey("matches.id", ondelete="CASCADE"), index=True)
    team_id:     Mapped[int]           = mapped_column(Integer, index=True)
    formation:   Mapped[Optional[str]] = mapped_column(String(10))
    starting_xi: Mapped[dict]          = mapped_column(JSONB)
    substitutes: Mapped[dict]          = mapped_column(JSONB)
    confirmed_at: Mapped[datetime]     = mapped_column(DateTime(timezone=True), server_default=func.now())
    source:      Mapped[str]           = mapped_column(String(50))

    def __repr__(self) -> str:
        return f"<ConfirmedLineup(match={self.match_id}, team={self.team_id}, formation={self.formation!r})>"


class InjuryReport(Base):
    """Reporte de lesiones y suspensiones."""
    __tablename__ = "injury_reports"

    id:              Mapped[int]                = mapped_column(Integer, primary_key=True)
    player_id:       Mapped[int]                = mapped_column(Integer, index=True)
    team_id:         Mapped[int]                = mapped_column(Integer, index=True)
    injury_type:     Mapped[Optional[str]]      = mapped_column(String(50))
    status:          Mapped[str]                = mapped_column(String(20))  # doubtful, out, returning
    expected_return: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True))
    reported_at:     Mapped[datetime]           = mapped_column(DateTime(timezone=True), server_default=func.now())
    resolved_at:     Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True))

    def __repr__(self) -> str:
        return f"<InjuryReport(player={self.player_id}, status={self.status!r})>"
