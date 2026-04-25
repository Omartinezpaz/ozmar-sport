# backend/app/models/lineup.py
from sqlalchemy import String, Integer, ForeignKey, Boolean
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database import Base

class MatchLineup(Base):
    __tablename__ = "match_lineups"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    match_id: Mapped[int] = mapped_column(ForeignKey("matches.id"))
    team_id: Mapped[int] = mapped_column(ForeignKey("teams.id"))
    
    player_id: Mapped[int] = mapped_column(ForeignKey("players.id"))
    number: Mapped[int] = mapped_column(Integer)
    position: Mapped[str] = mapped_column(String(50))  # G, D, M, F
    grid: Mapped[str] = mapped_column(String(20))     # "1:1" tactical position
    is_starting: Mapped[bool] = mapped_column(Boolean, default=True)
    
    # Formación táctica del equipo en este partido
    formation: Mapped[str] = mapped_column(String(20)) # e.g. "4-3-3"

    # Relaciones
    match = relationship("Match", back_populates="lineups")
    team = relationship("Team")
    player = relationship("Player")
