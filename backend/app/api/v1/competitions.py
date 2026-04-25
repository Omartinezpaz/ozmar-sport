# backend/app/api/v1/competitions.py
from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.schemas.competition import Competition
from app.schemas.standing import Standing
from app.schemas.responses import ApiResponse
from app.services.competition_service import CompetitionService

router = APIRouter()
comp_service = CompetitionService()

@router.get("/", response_model=ApiResponse[List[Competition]])
async def get_active_competitions(db: AsyncSession = Depends(get_db)):
    """Lista de todas las competiciones activas."""
    comps = await comp_service.get_active_competitions(db)
    return ApiResponse(data=comps)

@router.get("/{id}", response_model=ApiResponse[Competition])
async def get_competition(id: int, db: AsyncSession = Depends(get_db)):
    """Obtiene el detalle de una competición específica."""
    comp = await comp_service.get_competition_by_id(db, id)
    if not comp:
        raise HTTPException(status_code=404, detail="Competición no encontrada")
    return ApiResponse(data=comp)

@router.get("/{id}/standings", response_model=ApiResponse[List[Standing]])
async def get_competition_standings(id: int, db: AsyncSession = Depends(get_db)):
    """Obtiene la tabla de posiciones (clasificación) de una competición."""
    standings = await comp_service.get_standings(db, id)
    return ApiResponse(data=standings)
