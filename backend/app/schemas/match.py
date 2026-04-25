# backend/app/schemas/match.py
from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel
from .team import Team
from .competition import Competition
from .prediction import PredictionBase

class MatchEventBase(BaseModel):
    minute: int
    type: str
    player_name: str
    team_id: Optional[int] = None

class MatchEvent(MatchEventBase):
    id: int
    class Config:
        from_attributes = True

class MatchStatisticBase(BaseModel):
    category: str
    value: str
    team_id: Optional[int] = None

class MatchStatistic(MatchStatisticBase):
    id: int
    class Config:
        from_attributes = True

class MatchBase(BaseModel):
    scheduled_at: datetime
    status: str
    minute: Optional[int] = None
    score_home: Optional[int] = None
    score_away: Optional[int] = None

class MatchInList(MatchBase):
    id: int
    competition: Competition
    home_team: Team
    away_team: Team
    home_xg: Optional[float] = None
    away_xg: Optional[float] = None
    prediction: Optional[PredictionBase] = None

    class Config:
        from_attributes = True

class MatchDetail(MatchInList):
    events: List[MatchEvent] = []
    statistics: List[MatchStatistic] = []
    # lineups: List[MatchLineup] = [] # Implementar si es necesario
    ai_reasoning: Optional[str] = None

MatchResponse = MatchInList
