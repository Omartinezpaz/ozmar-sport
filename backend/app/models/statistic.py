# backend/app/models/statistic.py
"""Modelo de Estadísticas de Partido."""

from __future__ import annotations

from datetime import datetime
from typing import TYPE_CHECKING, Optional

from sqlalchemy import String, Integer, ForeignKey, Float, DateTime
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func

from app.database import Base

if TYPE_CHECKING:
    from app.models.match import Match
    from app.models.team import Team


class MatchStatistic(Base):
    __tablename__ = "match_statistics"

    # ── Identidad ─────────────────────────────────────────────────────────────
    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)

    # ── FK ────────────────────────────────────────────────────────────────────
    match_id: Mapped[int] = mapped_column(ForeignKey("matches.id"), nullable=False, index=True)
    team_id:  Mapped[int] = mapped_column(ForeignKey("teams.id"),   nullable=False, index=True)
    
    # ── Datos de la estadística ───────────────────────────────────────────────
    category: Mapped[str] = mapped_column(String(100))  # possession, shots, fouls, etc.
    value:    Mapped[str] = mapped_column(String(50))
    
    # ── Atajos de analítica ───────────────────────────────────────────────────
    possession_percent: Mapped[Optional[int]]   = mapped_column(Integer)
    shots_total:        Mapped[Optional[int]]   = mapped_column(Integer)
    shots_on_goal:      Mapped[Optional[int]]   = mapped_column(Integer)
    expected_goals:     Mapped[Optional[float]] = mapped_column(Float) # xG
    
    # ── Auditoría ─────────────────────────────────────────────────────────────
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    # ── Relaciones ────────────────────────────────────────────────────────────
    match: Mapped[Match] = relationship("Match", back_populates="statistics")
    team:  Mapped[Team]  = relationship("Team")

    def __repr__(self) -> str:
        return f"<MatchStatistic(id={self.id}, match={self.match_id}, team={self.team_id}, {self.category}={self.value})>"
