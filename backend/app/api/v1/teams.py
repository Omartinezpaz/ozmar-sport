# backend/app/api/v1/teams.py
from typing import List
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.schemas.team import Team
from app.schemas.player import SquadPlayer
from app.schemas.responses import ApiResponse
from app.services.team_service import TeamService

router = APIRouter()
team_service = TeamService()

@router.get("/search", response_model=ApiResponse[List[Team]])
async def search_teams(
    q: str = Query(..., min_length=2), 
    db: AsyncSession = Depends(get_db)
):
    """Busca equipos por nombre."""
    teams = await team_service.search_teams(db, q)
    return ApiResponse(data=teams)

@router.get("/{id}", response_model=ApiResponse[Team])
async def get_team(id: int, db: AsyncSession = Depends(get_db)):
    """Obtiene el detalle básico de un equipo."""
    team = await team_service.get_team_by_id(db, id)
    if not team:
        raise HTTPException(status_code=404, detail="Equipo no encontrado")
    return ApiResponse(data=team)

@router.get("/{id}/squad", response_model=ApiResponse[List[SquadPlayer]])
async def get_team_squad(id: int, db: AsyncSession = Depends(get_db)):
    """Obtiene la lista de jugadores de un equipo."""
    squad = await team_service.get_team_squad(db, id)
    return ApiResponse(data=squad)
