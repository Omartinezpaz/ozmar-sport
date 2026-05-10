# backend/app/schemas/prediction.py
from datetime import datetime
from typing import Optional, List, Dict
from pydantic import BaseModel, ConfigDict

class PredictionBase(BaseModel):
    home_win_prob: float
    draw_prob: float
    away_win_prob: float
    predicted_score_home: Optional[int] = None
    predicted_score_away: Optional[int] = None
    over_25_prob: float = 0.0
    btts_prob: float = 0.0
    pick: Optional[str] = None
    confidence_score: float
    ai_reasoning: Optional[str] = None
    model_version: str = "v1.0.0"
    
    # ✅ Campos de Valor (Elite)
    market_odds_home: Optional[float] = None
    market_odds_draw: Optional[float] = None
    market_odds_away: Optional[float] = None
    is_value_bet: bool = False
    ev_value: Optional[float] = 0.0
    
    model_config = ConfigDict(
        from_attributes=True,
        protected_namespaces=()
    )

class PredictionCreate(PredictionBase):
    match_id: int

class Prediction(PredictionBase):
    id: int
    match_id: int
    created_at: datetime
    updated_at: datetime

class PredictionPublic(BaseModel):
    id: int
    match_id: int
    home_win_prob: float
    draw_prob: float
    away_win_prob: float
    confidence_score: float
    created_at: datetime
    
    model_config = ConfigDict(
        from_attributes=True,
        protected_namespaces=()
    )


# --- Esquemas para Análisis Avanzado ---

class XGPoint(BaseModel):
    minute: int
    home_xg: float
    away_xg: float
    event: Optional[str] = None

class ConfidenceFactor(BaseModel):
    label: str
    impact: float # -1.0 to 1.0
    description: str

class DixonColesAnalysis(BaseModel):
    lambda_home: float
    lambda_away: float
    rho_correction: float
    probability_matrix: List[List[float]]

class PredictionAnalysis(BaseModel):
    id: int
    confidence_score: float
    ev_total: float
    dixon_coles: DixonColesAnalysis
    xg_timeline: List[XGPoint]
    confidence_factors: List[ConfidenceFactor]
    ai_reasoning: str
    narrative: Optional[Dict] = None
    updated_at: datetime

    model_config = ConfigDict(
        from_attributes=True,
        protected_namespaces=()
    )
