from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.services.bankroll_service import BankrollService
from app.api.v1.auth import get_current_user
from app.models.user import User
from app.schemas.responses import ApiResponse
from pydantic import BaseModel
from typing import Optional

router = APIRouter()

class BankrollUpdate(BaseModel):
    total_bankroll: Optional[float] = None
    k_strategy: Optional[str] = None
    max_stake_pct: Optional[float] = None
    min_stake_units: Optional[float] = None

@router.get("/settings", response_model=ApiResponse)
async def get_bankroll_settings(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Obtiene la configuración de bankroll del usuario."""
    settings = await BankrollService.get_or_create_settings(db, current_user.id)
    return ApiResponse(data={
        "total_bankroll": float(settings.total_bankroll),
        "k_strategy": settings.k_strategy,
        "max_stake_pct": float(settings.max_stake_pct),
        "min_stake_units": float(settings.min_stake_units)
    })

@router.patch("/settings", response_model=ApiResponse)
async def update_bankroll_settings(
    update: BankrollUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Actualiza la configuración de bankroll del usuario."""
    settings = await BankrollService.update_settings(
        db, 
        current_user.id, 
        **update.dict(exclude_unset=True)
    )
    return ApiResponse(data={
        "total_bankroll": float(settings.total_bankroll),
        "k_strategy": settings.k_strategy,
        "max_stake_pct": float(settings.max_stake_pct),
        "min_stake_units": float(settings.min_stake_units)
    })
