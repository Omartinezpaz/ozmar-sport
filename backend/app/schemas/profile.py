from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import date

class PerformanceMetrics(BaseModel):
    total_picks: int
    won_picks: int
    accuracy_rate: float  # %
    total_pnl: float      # unidades
    roi_percentage: float # %
    avg_odds: float
    current_tier: str     # "Free", "Pro", "Elite"

class ROIDataPoint(BaseModel):
    date: date
    bankroll: float
    roi: float
    accuracy: float

class UserProfileResponse(BaseModel):
    user_id: str
    email: str
    display_name: str
    bankroll_settings: dict
    metrics: PerformanceMetrics
    created_at: str

class PickExportRecord(BaseModel):
    match: str
    pick: str
    odds: float
    stake: float
    result: str
    pnl: float
    settled_at: str
