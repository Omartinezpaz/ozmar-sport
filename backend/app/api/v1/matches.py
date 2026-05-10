# backend/app/api/v1/matches.py
from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.schemas.match import MatchInList, MatchDetail
from app.schemas.responses import ApiResponse
from app.services.match_service import MatchService

router = APIRouter()
match_service = MatchService()

@router.get("/today", response_model=ApiResponse[List[MatchInList]])
async def get_today_matches(db: AsyncSession = Depends(get_db)):
    """Lista de partidos programados para el día de hoy."""
    matches = await match_service.get_today_matches(db)
    return ApiResponse(data=matches)

@router.get("/live", response_model=ApiResponse[List[MatchInList]])
async def get_live_matches(db: AsyncSession = Depends(get_db)):
    """Lista de partidos que se están jugando actualmente."""
    matches = await match_service.get_live_matches(db)
    return ApiResponse(data=matches)

@router.get("/{id}", response_model=ApiResponse[MatchDetail])
async def get_match_detail(id: int, db: AsyncSession = Depends(get_db)):
    """Detalle completo de un partido específico."""
    match = await match_service.get_match_by_id(db, id)
    if not match:
        raise HTTPException(status_code=404, detail="Partido no encontrado")
    return ApiResponse(data=match)

@router.get("/competition/{competition_id}", response_model=ApiResponse[List[MatchInList]])
async def get_competition_matches(competition_id: int, db: AsyncSession = Depends(get_db)):
    """Lista de partidos para una competición específica."""
    matches = await match_service.get_matches_by_competition(db, competition_id)
    return ApiResponse(data=matches)
