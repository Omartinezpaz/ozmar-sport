# backend/app/schemas/team.py
from typing import Optional
from pydantic import BaseModel

class TeamBase(BaseModel):
    name: str
    short_name: Optional[str] = None
    slug: Optional[str] = None
    logo_url: Optional[str] = None

class TeamCreate(TeamBase):
    external_id: str

class Team(TeamBase):
    id: int

    class Config:
        from_attributes = True
