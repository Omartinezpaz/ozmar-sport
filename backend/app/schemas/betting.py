from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
from datetime import datetime
from decimal import Decimal

class BettingPickBase(BaseModel):
    match_id: int
    pick_type: str # '1X2', 'over_under', 'btts'
    selected_outcome: str # 'home_win', 'over_2.5'
    actual_odds: Optional[float] = None
    suggested_stake: Optional[float] = 1.0
    notes: Optional[str] = None

class BettingPickCreate(BettingPickBase):
    slip_id: Optional[int] = None

class BettingPickUpdate(BaseModel):
    status: Optional[str] = None # pending, won, lost, void
    actual_odds: Optional[float] = None
    notes: Optional[str] = None

class BettingPickResponse(BettingPickBase):
    id: int
    slip_id: int
    status: str
    created_at: datetime
    
    model_config = ConfigDict(from_attributes=True)

class BettingSlipBase(BaseModel):
    name: str
    description: Optional[str] = None
    is_public: bool = False

class BettingSlipCreate(BettingSlipBase):
    pass

class BettingSlipResponse(BettingSlipBase):
    id: int
    user_id: int
    created_at: datetime
    updated_at: datetime
    picks: List[BettingPickResponse] = []
    
    model_config = ConfigDict(from_attributes=True)

class UserROIResponse(BaseModel):
    user_id: int
    total_picks: int
    won: int
    accuracy: float
    total_pnl: float
    roi: float
