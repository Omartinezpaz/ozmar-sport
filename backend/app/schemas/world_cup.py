from pydantic import BaseModel
from typing import List, Optional

class TeamChampionOdd(BaseModel):
    team_id: int
    team_name: str
    team_slug: str
    logo_url: Optional[str]
    probability: float  # 0.0 to 1.0
    odds: float         # 1 / probability

class WorldCupChampionResponse(BaseModel):
    last_updated: str
    predictions: List[TeamChampionOdd]
