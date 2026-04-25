# backend/app/schemas/standing.py
from pydantic import BaseModel
from .team import Team

class StandingBase(BaseModel):
    rank: int
    points: int
    played: int
    win: int
    draw: int
    lose: int
    goals_for: int
    goals_against: int

class Standing(StandingBase):
    id: int
    team: Team

    class Config:
        from_attributes = True
