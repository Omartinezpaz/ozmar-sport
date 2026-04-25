# backend/app/api/v1/standings.py
from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.schemas.standing import Standing as StandingSchema
from app.schemas.responses import ApiResponse
from app.services.standing_service import StandingService

router = APIRouter()
standing_service = StandingService()

@router.get("/{competition_code}", response_model=ApiResponse[List[StandingSchema]])
async def get_competition_standings(
    competition_code: str, 
    db: AsyncSession = Depends(get_db)
):
    """
    Obtiene la tabla de posiciones para una competición específica usando su código (ej: premier-league).
    """
    standings = await standing_service.get_standings_by_competition_code(db, competition_code)
    if not standings:
        # Intentar por ID si el código no funciona o retornar vacío
        try:
            comp_id = int(competition_code)
            standings = await standing_service.get_standings_by_competition_id(db, comp_id)
        except ValueError:
            pass
            
    return ApiResponse(data=standings)
