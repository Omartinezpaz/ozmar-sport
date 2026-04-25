# backend/app/models/player.py
from typing import Optional
from sqlalchemy import String, Integer, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database import Base

class Player(Base):
    __tablename__ = "players"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    external_id: Mapped[Optional[str]] = mapped_column(String(100), unique=True, index=True)
    name: Mapped[str] = mapped_column(String(200), index=True)
    position: Mapped[Optional[str]] = mapped_column(String(50))
    photo_url: Mapped[Optional[str]] = mapped_column(String(500))

class TeamSquad(Base):
    __tablename__ = "team_squads"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    team_id: Mapped[int] = mapped_column(ForeignKey("teams.id"))
    player_id: Mapped[int] = mapped_column(ForeignKey("players.id"))
    number: Mapped[Optional[int]] = mapped_column(Integer)

class TopScorer(Base):
    __tablename__ = "top_scorers"
    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    competition_id: Mapped[int] = mapped_column(ForeignKey("competitions.id"), index=True)
    player_id: Mapped[int] = mapped_column(ForeignKey("players.id"))
    goals: Mapped[int] = mapped_column(Integer, default=0)
    assists: Mapped[Optional[int]] = mapped_column(Integer, default=0)
    played: Mapped[Optional[int]] = mapped_column(Integer, default=0)

    # Relaciones
    competition = relationship("Competition")
    player = relationship("Player")
