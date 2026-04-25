from pydantic import BaseModel, Field
from typing import List, Optional, Dict
from datetime import datetime
from app.schemas.match import MatchResponse

class QuinielaMatchResponse(BaseModel):
    id: int
    match_id: int
    order_index: int
    odds_snapshot: Optional[Dict[str, float]] = None
    match: Optional[MatchResponse] = None

    class Config:
        from_attributes = True

class QuinielaBase(BaseModel):
    name: str
    season_week: int
    status: str = "open"
    is_public: bool = True
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    prize_pool: float = 0.0
    scoring_rules: Dict[str, int] = Field(default_factory=lambda: {"win": 3, "draw": 1, "exact": 5})

class QuinielaCreate(QuinielaBase):
    match_ids: List[int]

class QuinielaResponse(QuinielaBase):
    id: int
    invite_code: Optional[str] = None
    created_at: datetime
    matches: List[QuinielaMatchResponse] = []

    class Config:
        from_attributes = True

class QuinielaEntryCreate(BaseModel):
    quiniela_id: int
    picks: Dict[int, str] # {match_id: "1" | "X" | "2"}

class QuinielaEntryResponse(BaseModel):
    id: int
    user_id: int
    quiniela_id: int
    picks_json: Dict[int, str]
    points: int
    rank: Optional[int] = None
    created_at: datetime

    class Config:
        from_attributes = True

class UserEntrySchema(BaseModel):
    id: int
    quiniela_id: int
    quiniela_name: str
    season_week: int
    status: str
    points: int
    rank: Optional[int]
    total_participants: int
    end_date: datetime

    class Config:
        from_attributes = True
