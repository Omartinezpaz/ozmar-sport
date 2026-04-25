from typing import List, Dict
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.schemas.betting import (
    BettingSlipResponse, BettingSlipCreate, 
    BettingPickResponse, BettingPickCreate, 
    BettingPickUpdate, UserROIResponse
)
from app.schemas.responses import ApiResponse
from app.services.betting_service import BettingService

router = APIRouter(prefix="/betting", tags=["💰 Mi Quiniela (Tracking)"])
betting_service = BettingService()

@router.post("/slips", response_model=ApiResponse[BettingSlipResponse])
async def create_slip(
    slip_in: BettingSlipCreate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user)
):
    """Crea un nuevo boleto de apuestas (Mi Quiniela)."""
    slip = await betting_service.create_slip(db, user.id, slip_in)
    return ApiResponse(data=slip)

@router.get("/slips", response_model=ApiResponse[List[BettingSlipResponse]])
async def get_slips(
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user)
):
    """Obtiene todos los boletos de apuestas del usuario."""
    slips = await betting_service.get_user_slips(db, user.id)
    return ApiResponse(data=slips)

@router.post("/picks", response_model=ApiResponse[BettingPickResponse])
async def add_pick(
    pick_in: BettingPickCreate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user)
):
    """Añade una selección a un boleto existente."""
    try:
        pick = await betting_service.add_pick_to_slip(db, user.id, pick_in)
        return ApiResponse(data=pick)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.patch("/picks/{pick_id}", response_model=ApiResponse[BettingPickResponse])
async def update_pick(
    pick_id: int,
    pick_update: BettingPickUpdate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user)
):
    """Actualiza un pick (marcar como ganado/perdido, cambiar cuota, etc)."""
    try:
        pick = await betting_service.update_pick(db, user.id, pick_id, pick_update)
        return ApiResponse(data=pick)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/roi", response_model=ApiResponse[UserROIResponse])
async def get_my_roi(
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user)
):
    """Obtiene las estadísticas de ROI y Bankroll del usuario."""
    stats = await betting_service.get_user_roi_stats(db, user.id)
    return ApiResponse(data=stats)
