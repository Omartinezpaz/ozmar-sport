# backend/app/schemas/player.py
from typing import Optional
from pydantic import BaseModel

class PlayerBase(BaseModel):
    name: str
    position: Optional[str] = None
    photo_url: Optional[str] = None

class Player(PlayerBase):
    id: int

    class Config:
        from_attributes = True

class SquadPlayer(Player):
    number: Optional[int] = None
