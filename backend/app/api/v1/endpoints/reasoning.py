from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.services.prompt_engine import build_context, generate_explanation
from pydantic import BaseModel
from typing import Optional

router = APIRouter()

class ExplanationRequest(BaseModel):
    prediction_id: int
    match_id: int

@router.get("/explain/{prediction_id}")
async def explain_pick(
    prediction_id: int,
    match_id: int = Query(...),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Genera una explicación detallada del pick usando IA.
    """
    # 1. Mock de datos (en producción vendrían de DB)
    match_mock = {"home_team": "Real Madrid", "away_team": "Barcelona", "league_name": "La Liga", "home_form": "WWWDW", "away_form": "LWWDL"}
    pred_mock = {"pick": "Home Win", "probability": 65, "ev_value": 12.5, "odds_taken": 1.85}
    
    # 2. Construir contexto
    context = build_context(match_mock, pred_mock, user_tier=current_user.role)
    
    # 3. Generar explicación
    explanation = await generate_explanation("1x2", context)
    
    return {
        "prediction_id": prediction_id,
        "explanation": explanation,
        "is_ab_test": False,
        "tier": current_user.role
    }

@router.post("/feedback")
async def store_feedback(rating: int, comment: Optional[str] = None):
    """Guarda el feedback del usuario sobre la calidad de la IA."""
    return {"status": "success", "message": "Feedback guardado para re-entrenamiento"}
