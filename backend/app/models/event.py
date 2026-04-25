# backend/app/models/event.py
from typing import Optional
from sqlalchemy import String, Integer, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database import Base

class MatchEvent(Base):
    __tablename__ = "match_events"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    match_id: Mapped[int] = mapped_column(ForeignKey("matches.id"))
    minute: Mapped[int] = mapped_column(Integer)
    extra_minute: Mapped[Optional[int]] = mapped_column(Integer)
    
    team_id: Mapped[int] = mapped_column(ForeignKey("teams.id"))
    player_id: Mapped[Optional[int]] = mapped_column(ForeignKey("players.id"))
    assist_player_id: Mapped[Optional[int]] = mapped_column(ForeignKey("players.id"))
    
    type: Mapped[str] = mapped_column(String(50))  # goal, card, substitution
    detail: Mapped[Optional[str]] = mapped_column(String(100)) # yellow card, normal goal
    comments: Mapped[Optional[str]] = mapped_column(String(255))

    # Relaciones
    match = relationship("Match", back_populates="events")
    team = relationship("Team")
    player = relationship("Player", foreign_keys=[player_id])
    assist_player = relationship("Player", foreign_keys=[assist_player_id])
