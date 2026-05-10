# backend/app/api/v1/admin/financial.py
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.models.user import User
from app.core.security import get_current_user
from app.services.financial_metrics import get_financial_summary

router = APIRouter()

@router.get("/summary")
async def get_financial_summary_endpoint(
    days: int = Query(30, ge=7, le=365),
    group_by: str = Query("day", regex="^(day|week|month)$"),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Dashboard financiero para admins.
    Solo accesible con rol 'admin'.
    """
    # Verificar RBAC
    if getattr(current_user, 'role', 'user') != "admin":
        raise HTTPException(status_code=403, detail="Acceso denegado. Se requieren privilegios de administrador.")
    
    return await get_financial_summary(db, days, group_by)
