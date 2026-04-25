from datetime import datetime, timezone
from typing import List, Dict, Literal, Optional
from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks, status, Request
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from sqlalchemy.orm import selectinload
from pydantic import BaseModel, Field

from app.database import get_db
from app.core.security import get_current_user
from app.models.quiniela import Quiniela, QuinielaEntry, QuinielaMatch
from app.models.user import User
from app.schemas.quiniela import (
    QuinielaResponse, QuinielaCreate, QuinielaEntryCreate, 
    QuinielaEntryResponse, UserEntrySchema
)
from app.schemas.responses import ApiResponse
from app.services.quiniela_service import QuinielaService
from app.workers.quiniela_tasks import validate_and_save_entry_task

router = APIRouter(prefix="/quinielas", tags=["🎯 Quinielas"])

# --- ENDPOINTS ---

@router.get("/active", response_model=ApiResponse[List[QuinielaResponse]])
async def list_active_quinielas(
    db: AsyncSession = Depends(get_db)
):
    """Lista las quinielas abiertas para participación."""
    service = QuinielaService(db)
    quinielas = await service.get_active_quinielas()
    return ApiResponse(success=True, data=quinielas)

@router.get("/user/entries", response_model=ApiResponse[List[Dict]])
async def get_user_entries(
    db: AsyncSession = Depends(get_db), 
    user: User = Depends(get_current_user)
):
    """Obtiene el historial de participaciones del usuario en quinielas."""
    service = QuinielaService(db)
    entries = await service.get_user_entries(user.id)
    
    response_data = []
    for entry in entries:
        q = entry.quiniela
        # Podríamos optimizar esto contando en el servicio si es necesario
        count_stmt = select(func.count(QuinielaEntry.id)).where(QuinielaEntry.quiniela_id == q.id)
        count_res = await db.execute(count_stmt)
        total = count_res.scalar() or 0
        
        response_data.append({
            "id": entry.id,
            "quiniela_id": q.id,
            "quiniela_name": q.name,
            "season_week": q.season_week,
            "status": q.status,
            "points": entry.points,
            "rank": entry.rank,
            "total_participants": total,
            "end_date": q.end_date
        })
    return ApiResponse(data=response_data)

@router.get("/me", response_model=ApiResponse[List[Dict]])
async def get_my_quinielas(
    db: AsyncSession = Depends(get_db), 
    user: User = Depends(get_current_user)
):
    """Alias para /user/entries para compatibilidad con el frontend."""
    return await get_user_entries(db, user)

@router.get("/{quiniela_id}", response_model=ApiResponse[QuinielaResponse])
async def get_quiniela_detail(
    quiniela_id: int,
    db: AsyncSession = Depends(get_db)
):
    """Obtiene el detalle de una quiniela con sus partidos."""
    service = QuinielaService(db)
    quiniela = await service.get_quiniela_by_id(quiniela_id)
    if not quiniela:
        raise HTTPException(status_code=404, detail="Quiniela no encontrada")
    return ApiResponse(success=True, data=quiniela)

@router.get("/code/{code}", response_model=ApiResponse[QuinielaResponse])
async def get_quiniela_by_invite_code(
    code: str,
    db: AsyncSession = Depends(get_db)
):
    """Busca una quiniela por su código de invitación."""
    service = QuinielaService(db)
    quiniela = await service.get_quiniela_by_code(code)
    if not quiniela:
        raise HTTPException(status_code=404, detail="Código de invitación inválido o quiniela no encontrada")
    return ApiResponse(success=True, data=quiniela)

@router.post("/{quiniela_id}/submit")
async def submit_quiniela_picks(
    quiniela_id: int,
    data: QuinielaEntryCreate,
    request: Request,
    background_tasks: BackgroundTasks,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user)
):
    """
    Registra los picks de un usuario para una quiniela específica.
    Incluye validación de deadlines y auditoría de seguridad.
    """
    # 1. Verificar existencia y estado de la quiniela
    stmt = select(Quiniela).options(selectinload(Quiniela.matches)).where(Quiniela.id == quiniela_id)
    res = await db.execute(stmt)
    quiniela = res.scalar_one_or_none()
    
    if not quiniela:
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail="Quiniela no encontrada")
    
    if quiniela.status != "open":
        raise HTTPException(status.HTTP_400_BAD_REQUEST, detail=f"La quiniela está {quiniela.status}")
    
    now = datetime.now(timezone.utc)
    if quiniela.end_date and now > quiniela.end_date:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, detail="El plazo de participación ha expirado")

    # 2. Validar que los matches coincidan con la quiniela
    valid_match_ids = {m.match_id for m in quiniela.matches}
    if set(map(int, data.picks.keys())) != valid_match_ids:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, detail="Los partidos enviados no coinciden con esta jornada")

    # 3. Evitar duplicados (O actualizar si lo permitimos)
    dup_stmt = select(QuinielaEntry).where(
        QuinielaEntry.quiniela_id == quiniela_id,
        QuinielaEntry.user_id == user.id
    )
    dup_res = await db.execute(dup_stmt)
    if dup_res.scalar_one_or_none():
        # En lugar de error, podríamos actualizar, pero el endpoint anterior sugería "ya has participado"
        # Mantendremos la lógica de background task para el guardado seguro
        pass

    # 4. Delegar guardado y auditoría a Celery (Background)
    validate_and_save_entry_task.delay(
        user_id=user.id,
        quiniela_id=quiniela_id,
        picks=data.picks,
        ip_address=request.client.host,
        user_agent=request.headers.get("user-agent", "Unknown")
    )
    
    return ApiResponse(
        success=True,
        data={"message": "Picks recibidos. Tu participación será procesada en breve."}
    )

@router.get("/{quiniela_id}/leaderboard", response_model=ApiResponse[List[Dict]])
async def get_leaderboard(
    quiniela_id: int,
    db: AsyncSession = Depends(get_db)
):
    """Obtiene el ranking de una quiniela específica."""
    service = QuinielaService(db)
    leaderboard = await service.get_quiniela_leaderboard(quiniela_id)
    return ApiResponse(success=True, data=leaderboard)

# Endpoints Administrativos (Solo para superusuarios)
@router.post("/admin/create", response_model=ApiResponse[QuinielaResponse])
async def admin_create_quiniela(
    data: QuinielaCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if not current_user.is_superuser:
        raise HTTPException(status_code=403, detail="No tienes permisos para esta acción")
    
    service = QuinielaService(db)
    quiniela = await service.create_quiniela(data)
    return ApiResponse(success=True, data=quiniela)
