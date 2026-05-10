# backend/app/api/v1/endpoints/predictions.py
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.models.user import User
from app.core.security import get_current_user
from app.services.ai_narrative import get_or_generate_analysis
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
from datetime import datetime

router = APIRouter()

class AnalysisResponse(BaseModel):
    id: str
    prediction_id: int
    summary: str
    key_factors: List[Dict[str, Any]]
    confidence_breakdown: Dict[str, float]
    dixon_coles: Optional[Dict[str, Any]] = None
    xg_timeline: Optional[List[Dict[str, Any]]] = None
    narrative: Optional[Dict[str, Any]] = None
    technical_notes: Optional[str] = None
    model_version: str
    generated_at: datetime

    class Config:
        from_attributes = True

@router.get("/{prediction_id}/analysis", response_model=AnalysisResponse)
async def get_prediction_analysis(
    prediction_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Recupera el análisis IA detallado para una predicción específica.
    Implementación 'Elite' con desgloses tácticos completos.
    """
    analysis = await get_or_generate_analysis(prediction_id, db)
    
    if not analysis:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Análisis no encontrado para esta predicción."
        )
    
    # Ocultar campos avanzados si el usuario no es PRO/ELITE
    user_plan = getattr(current_user, 'current_plan', 'free')
    if user_plan not in ['pro', 'elite', 'admin']:
        # En el plan free ocultamos casi todo el valor táctico
        analysis.technical_notes = None
        analysis.dixon_coles = None
        analysis.xg_timeline = None
        analysis.narrative = None
        
    return analysis
