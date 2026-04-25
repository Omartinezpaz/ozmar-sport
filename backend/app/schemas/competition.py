# backend/app/schemas/competition.py
from typing import Optional
from pydantic import BaseModel, ConfigDict

class CompetitionBase(BaseModel):
    name: str
    short_name: Optional[str] = None
    slug: Optional[str] = None
    logo_url: Optional[str] = None
    type: Optional[str] = None # league, cup, etc.

class CompetitionCreate(CompetitionBase):
    external_id: str
    country_id: Optional[int] = None

class Competition(CompetitionBase):
    id: int
    country_id: Optional[int] = None

    model_config = ConfigDict(from_attributes=True)
