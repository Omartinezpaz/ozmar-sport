# backend/app/models/match.py
"""Modelo de Partidos con relaciones completas."""

from __future__ import annotations

from datetime import datetime
from typing import Optional, TYPE_CHECKING

from sqlalchemy import DateTime, Float, ForeignKey, Integer, String
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func

from app.database import Base

if TYPE_CHECKING:
    from app.models.competition import Competition
    from app.models.team import Team
    from app.models.event import MatchEvent
    from app.models.statistic import MatchStatistic
    from app.models.lineup import MatchLineup
    from app.models.prediction import Prediction
    from app.models.odds import MatchOdds
    from app.models.quiniela import QuinielaMatch
    from app.models.prediction_record import PredictionRecord
    from app.models.world_cup import WorldCupPrediction

# ─── Constantes ───────────────────────────────────────────────────────────────

_RESULT_MAP = {
    lambda h, a: h > a: "1",
    lambda h, a: h < a: "2",
}


class Match(Base):
    __tablename__ = "matches"

    # ── Identidad ─────────────────────────────────────────────────────────────
    id:          Mapped[int]           = mapped_column(Integer, primary_key=True, index=True)
    external_id: Mapped[Optional[str]] = mapped_column(String(100), unique=True, index=True)

    # ── Competición ───────────────────────────────────────────────────────────
    competition_id: Mapped[int]           = mapped_column(ForeignKey("competitions.id"), nullable=False, index=True)
    season_id:      Mapped[Optional[int]] = mapped_column(ForeignKey("competition_seasons.id"), index=True)
    group_id:       Mapped[Optional[int]] = mapped_column(ForeignKey("competition_groups.id"))

    # ── Equipos ───────────────────────────────────────────────────────────────
    home_team_id: Mapped[int] = mapped_column(ForeignKey("teams.id"), nullable=False, index=True)
    away_team_id: Mapped[int] = mapped_column(ForeignKey("teams.id"), nullable=False, index=True)

    # ── Estado del partido ────────────────────────────────────────────────────
    scheduled_at: Mapped[datetime]     = mapped_column(DateTime(timezone=True), nullable=False, index=True)
    status:       Mapped[str]          = mapped_column(String(30), default="scheduled", index=True)
    minute:       Mapped[Optional[int]] = mapped_column(Integer)

    # ── Marcador ──────────────────────────────────────────────────────────────
    score_home:    Mapped[Optional[int]] = mapped_column(Integer)
    score_away:    Mapped[Optional[int]] = mapped_column(Integer)
    score_ht_home: Mapped[Optional[int]] = mapped_column(Integer)
    score_ht_away: Mapped[Optional[int]] = mapped_column(Integer)
    
    # ── Estadísticas Avanzadas (xG) ──────────────────────────────────────────
    home_xg:       Mapped[Optional[float]] = mapped_column(Float)
    away_xg:       Mapped[Optional[float]] = mapped_column(Float)
    
    # ── Metadatos del Partido ─────────────────────────────────────────────────
    venue:          Mapped[Optional[str]] = mapped_column(String(200))
    referee:        Mapped[Optional[str]] = mapped_column(String(200))
    round:          Mapped[Optional[str]] = mapped_column(String(100))
    leg:            Mapped[Optional[int]] = mapped_column(Integer)
    aggregate_home: Mapped[Optional[int]] = mapped_column(Integer)
    aggregate_away: Mapped[Optional[int]] = mapped_column(Integer)
    raw_competition_name: Mapped[Optional[str]] = mapped_column(String(255))
    
    # ── SEO y Otros ───────────────────────────────────────────────────────────
    slug:           Mapped[Optional[str]] = mapped_column(String(300), unique=True, index=True)
    raw_data:       Mapped[Optional[dict]] = mapped_column(JSONB)
    last_synced_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True))

    # ── Auditoría ─────────────────────────────────────────────────────────────
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    # ── Relaciones ────────────────────────────────────────────────────────────
    competition: Mapped[Competition]              = relationship("Competition", back_populates="matches")
    home_team:   Mapped[Team]                    = relationship("Team", foreign_keys=[home_team_id])
    away_team:   Mapped[Team]                    = relationship("Team", foreign_keys=[away_team_id])

    events:             Mapped[list[MatchEvent]]       = relationship("MatchEvent",        back_populates="match", cascade="all, delete-orphan")
    statistics:         Mapped[list[MatchStatistic]]   = relationship("MatchStatistic",    back_populates="match", cascade="all, delete-orphan")
    lineups:            Mapped[list[MatchLineup]]      = relationship("MatchLineup",       back_populates="match", cascade="all, delete-orphan")
    odds:               Mapped[list[MatchOdds]]        = relationship("MatchOdds",         back_populates="match", cascade="all, delete-orphan")
    quiniela_matches:   Mapped[list[QuinielaMatch]]    = relationship("QuinielaMatch",     back_populates="match", cascade="all, delete-orphan")
    prediction_records: Mapped[list[PredictionRecord]] = relationship("PredictionRecord",  back_populates="match", cascade="all, delete-orphan")
    wc_predictions:     Mapped[list[WorldCupPrediction]] = relationship("WorldCupPrediction", back_populates="match", cascade="all, delete-orphan")

    prediction: Mapped[Optional[Prediction]] = relationship("Prediction", back_populates="match", uselist=False)

    # ── Métodos ───────────────────────────────────────────────────────────────

    def __repr__(self) -> str:
        return f"<Match(id={self.id}, home={self.home_team_id}, away={self.away_team_id})>"

    @property
    def is_finished(self) -> bool:
        """True si el partido tiene marcador completo."""
        return self.score_home is not None and self.score_away is not None

    @property
    def result(self) -> Optional[str]:
        """Retorna '1', 'X' o '2' según el marcador. None si no hay datos."""
        if not self.is_finished:
            return None
        if self.score_home > self.score_away:  # type: ignore[operator]
            return "1"
        if self.score_home < self.score_away:  # type: ignore[operator]
            return "2"
        return "X"

    @property
    def score_display(self) -> str:
        """Marcador legible. Ej: '2 - 1' o 'vs' si no hay datos."""
        if not self.is_finished:
            return "vs"
        return f"{self.score_home} - {self.score_away}"

    @property
    def total_goals(self) -> Optional[int]:
        """Total de goles marcados. None si no hay datos."""
        if not self.is_finished:
            return None
        return self.score_home + self.score_away  # type: ignore[operator]