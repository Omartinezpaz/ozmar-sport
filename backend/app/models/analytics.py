"""Analytics de rendimiento: performances, goles y comentarios de partidos."""
from __future__ import annotations

from datetime import datetime
from typing import TYPE_CHECKING, List, Optional

from sqlalchemy import ARRAY, Boolean, DateTime, ForeignKey, Integer, Numeric, String, Text, Float
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func

from app.database import Base

if TYPE_CHECKING:
    from app.models.match import Match
    from app.models.player import Player
    from app.models.team import Team
    from app.models.user import User


class PlayerPerformance(Base):
    """Rendimiento individual de un jugador en un partido."""
    __tablename__ = "player_performances"

    id:               Mapped[int]           = mapped_column(Integer, primary_key=True, index=True)
    player_id:        Mapped[int]           = mapped_column(ForeignKey("players.id", ondelete="CASCADE"), nullable=False, index=True)
    match_id:         Mapped[int]           = mapped_column(ForeignKey("matches.id", ondelete="CASCADE"), nullable=False, index=True)
    minutes_played:   Mapped[Optional[int]] = mapped_column(Integer)
    goals:            Mapped[int]           = mapped_column(Integer, default=0)
    assists:          Mapped[int]           = mapped_column(Integer, default=0)
    xg:               Mapped[Optional[float]] = mapped_column(Numeric(4, 3))
    xa:               Mapped[Optional[float]] = mapped_column(Numeric(4, 3))
    passes_completed: Mapped[Optional[int]] = mapped_column(Integer)
    passes_attempted: Mapped[Optional[int]] = mapped_column(Integer)
    duels_won:        Mapped[Optional[int]] = mapped_column(Integer)
    created_at:       Mapped[datetime]      = mapped_column(DateTime(timezone=True), server_default=func.now())

    # ── Relaciones ────────────────────────────────────────────────────────────
    player: Mapped[Player] = relationship("Player")
    match:  Mapped[Match]  = relationship("Match")

    def __repr__(self) -> str:
        return f"<PlayerPerformance(player={self.player_id}, match={self.match_id}, g={self.goals})>"


class GoalEvent(Base):
    """Evento de gol individual con tipo y minuto."""
    __tablename__ = "goal_events"

    id:          Mapped[int]                = mapped_column(Integer, primary_key=True, index=True)
    match_id:    Mapped[int]                = mapped_column(ForeignKey("matches.id", ondelete="CASCADE"), nullable=False, index=True)
    team_id:     Mapped[int]                = mapped_column(ForeignKey("teams.id", ondelete="CASCADE"), nullable=False, index=True)
    player_id:   Mapped[Optional[int]]      = mapped_column(ForeignKey("players.id", ondelete="SET NULL"))
    minute:      Mapped[int]                = mapped_column(Integer, nullable=False, index=True)
    goal_type:   Mapped[Optional[str]]      = mapped_column(String(20))  # open_play, set_piece, penalty, own_goal
    is_conceded: Mapped[bool]               = mapped_column(Boolean, default=False, index=True)
    created_at:  Mapped[datetime]           = mapped_column(DateTime(timezone=True), server_default=func.now())

    # ── Relaciones ────────────────────────────────────────────────────────────
    match:  Mapped[Match]           = relationship("Match")
    team:   Mapped[Team]            = relationship("Team")
    player: Mapped[Optional[Player]] = relationship("Player")

    def __repr__(self) -> str:
        return f"<GoalEvent(match={self.match_id}, min={self.minute}, type={self.goal_type!r})>"


class MatchCommentary(Base):
    """Comentario de usuario sobre un minuto específico de un partido."""
    __tablename__ = "match_commentaries"

    id:        Mapped[int]                = mapped_column(Integer, primary_key=True, index=True)
    match_id:  Mapped[int]                = mapped_column(ForeignKey("matches.id", ondelete="CASCADE"), nullable=False, index=True)
    user_id:   Mapped[int]                = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    minute:    Mapped[Optional[int]]      = mapped_column(Integer)
    content:   Mapped[str]                = mapped_column(Text, nullable=False)
    sentiment: Mapped[Optional[str]]      = mapped_column(String(10))  # positive, negative, neutral
    tags:      Mapped[Optional[List[str]]] = mapped_column(ARRAY(String))
    is_public: Mapped[bool]               = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime]          = mapped_column(DateTime(timezone=True), server_default=func.now())

    # ── Relaciones ────────────────────────────────────────────────────────────
    match: Mapped[Match] = relationship("Match")
    user:  Mapped[User]  = relationship("User")

    def __repr__(self) -> str:
        return f"<MatchCommentary(match={self.match_id}, user={self.user_id}, min={self.minute})>"


class MatchPredictionHistory(Base):
    """Historial de predicciones para un partido (Serie Temporal)."""
    __tablename__ = "match_predictions_history"

    id:             Mapped[int]           = mapped_column(Integer, primary_key=True)
    time:           Mapped[datetime]      = mapped_column(DateTime(timezone=True), server_default=func.now(), index=True)
    match_id:       Mapped[int]           = mapped_column(ForeignKey("matches.id", ondelete="CASCADE"), nullable=False, index=True)
    
    # Probabilidades
    home_win_prob:  Mapped[Optional[float]] = mapped_column(Float)
    draw_prob:      Mapped[Optional[float]] = mapped_column(Float)
    away_win_prob:  Mapped[Optional[float]] = mapped_column(Float)
    over_25_prob:   Mapped[Optional[float]] = mapped_column(Float)
    under_25_prob:  Mapped[Optional[float]] = mapped_column(Float)
    
    metadata_json:  Mapped[Optional[dict]]  = mapped_column(JSONB)  # 'metadata' es reservado en SQLAlchemy

    # ── Relaciones ────────────────────────────────────────────────────────────
    match: Mapped[Match] = relationship("Match")

    def __repr__(self) -> str:
        return f"<MatchPredictionHistory(match={self.match_id}, time={self.time})>"
