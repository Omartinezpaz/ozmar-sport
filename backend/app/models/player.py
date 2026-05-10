# backend/app/models/player.py
from __future__ import annotations

from datetime import datetime, date
from typing import TYPE_CHECKING, List, Optional

from sqlalchemy import ForeignKey, Integer, String, Boolean, Date, DateTime
from sqlalchemy.sql import func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base

if TYPE_CHECKING:
    from app.models.competition import Competition
    from app.models.event import MatchEvent
    from app.models.team import Team
    from app.models.country import Country


class Player(Base):
    __tablename__ = "players"

    # ── Identidad ─────────────────────────────────────────────────────────────
    id:          Mapped[int]           = mapped_column(Integer, primary_key=True)
    external_id: Mapped[Optional[str]] = mapped_column(String(100), unique=True, index=True)

    # ── Datos básicos ─────────────────────────────────────────────────────────
    name:       Mapped[str]           = mapped_column(String(200), index=True)
    first_name: Mapped[Optional[str]] = mapped_column(String(100))
    last_name:  Mapped[Optional[str]] = mapped_column(String(100))
    date_of_birth: Mapped[Optional[date]] = mapped_column(Date)
    position:   Mapped[Optional[str]] = mapped_column(String(50))
    number:     Mapped[Optional[int]] = mapped_column(Integer)
    photo_url:  Mapped[Optional[str]] = mapped_column(String(500))
    foot:       Mapped[Optional[str]] = mapped_column(String(20)) # 'left', 'right', 'both'
    height_cm:  Mapped[Optional[int]] = mapped_column(Integer)
    weight_kg:  Mapped[Optional[int]] = mapped_column(Integer)
    is_active:  Mapped[bool]          = mapped_column(Boolean, default=True)

    # ── FK ────────────────────────────────────────────────────────────────────
    nationality_id:  Mapped[Optional[int]] = mapped_column(ForeignKey("countries.id"), index=True)
    current_team_id: Mapped[Optional[int]] = mapped_column(ForeignKey("teams.id"), index=True)

    # ── Auditoría ─────────────────────────────────────────────────────────────
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    # ── Relaciones ────────────────────────────────────────────────────────────
    nationality:        Mapped[Optional[Country]] = relationship("Country")
    current_team:       Mapped[Optional[Team]]    = relationship("Team", foreign_keys=[current_team_id])
    squads:             Mapped[List[TeamSquad]]  = relationship("TeamSquad", back_populates="player", cascade="all, delete-orphan")
    top_scorer_entries: Mapped[List[TopScorer]]  = relationship("TopScorer", back_populates="player", cascade="all, delete-orphan")
    events:             Mapped[List[MatchEvent]] = relationship("MatchEvent", foreign_keys="[MatchEvent.player_id]", back_populates="player")
    assist_events:      Mapped[List[MatchEvent]] = relationship("MatchEvent", foreign_keys="[MatchEvent.assist_player_id]", back_populates="assist_player")

    def __repr__(self) -> str:
        return f"<Player(id={self.id}, name={self.name!r})>"


class TeamSquad(Base):
    __tablename__ = "team_squads"

    id:        Mapped[int]           = mapped_column(Integer, primary_key=True)
    team_id:   Mapped[int]           = mapped_column(ForeignKey("teams.id", ondelete="CASCADE"), index=True)
    player_id: Mapped[int]           = mapped_column(ForeignKey("players.id", ondelete="CASCADE"), index=True)
    number:    Mapped[Optional[int]] = mapped_column(Integer)

    # ── Relaciones ────────────────────────────────────────────────────────────
    team:   Mapped[Team]   = relationship("Team",   back_populates="squad")
    player: Mapped[Player] = relationship("Player", back_populates="squads")

    def __repr__(self) -> str:
        return f"<TeamSquad(team_id={self.team_id}, player_id={self.player_id}, number={self.number})>"


class TopScorer(Base):
    __tablename__ = "top_scorers"

    id:             Mapped[int]           = mapped_column(Integer, primary_key=True, index=True)
    competition_id: Mapped[int]           = mapped_column(ForeignKey("competitions.id", ondelete="CASCADE"), index=True)
    player_id:      Mapped[int]           = mapped_column(ForeignKey("players.id", ondelete="CASCADE"), index=True)
    goals:          Mapped[int]           = mapped_column(Integer, default=0)
    assists:        Mapped[Optional[int]] = mapped_column(Integer, default=0)
    played:         Mapped[Optional[int]] = mapped_column(Integer, default=0)

    # ── Relaciones ────────────────────────────────────────────────────────────
    competition: Mapped[Competition] = relationship("Competition", back_populates="top_scorers")
    player:      Mapped[Player]      = relationship("Player",      back_populates="top_scorer_entries")

    def __repr__(self) -> str:
        return f"<TopScorer(player_id={self.player_id}, goals={self.goals})>"

