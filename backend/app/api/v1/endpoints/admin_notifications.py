from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from app.database import get_db
from app.models.user import User
from app.models.notification import BulkNotificationTask, UserNotificationPref
from app.schemas.responses import ApiResponse
from app.api.v1.auth import get_current_user
from pydantic import BaseModel
from typing import List, Optional
import asyncio

router = APIRouter()

class AudienceFilter(BaseModel):
    roles: Optional[List[str]] = None
    has_telegram: Optional[bool] = None
    is_active: Optional[bool] = None

class BulkNotificationRequest(BaseModel):
    type: str
    message: str
    filters: AudienceFilter

async def get_current_admin(current_user: User = Depends(get_current_user)):
    if current_user.role != 'admin':
        raise HTTPException(status_code=403, detail="Acceso denegado: Se requieren permisos de administrador")
    return current_user

@router.post("/audiences/count", response_model=ApiResponse)
async def get_audience_count(
    filters: AudienceFilter,
    db: AsyncSession = Depends(get_db),
    admin: User = Depends(get_current_admin)
):
    """Calcula cuántos usuarios recibirían la notificación según los filtros."""
    query = select(func.count(User.id))
    
    if filters.roles:
        query = query.where(User.role.in_(filters.roles))
    if filters.has_telegram:
        query = query.where(User.telegram_id.is_not(None))
    
    count = await db.scalar(query)
    return ApiResponse(data={"count": count})

@router.post("/send", response_model=ApiResponse)
async def send_bulk(
    request: BulkNotificationRequest,
    db: AsyncSession = Depends(get_db),
    admin: User = Depends(get_current_admin)
):
    """Crea una tarea masiva e inicia el envío vía Celery."""
    # 1. Obtener lista de IDs
    query = select(User.id)
    if request.filters.roles:
        query = query.where(User.role.in_(request.filters.roles))
    if request.filters.has_telegram:
        query = query.where(User.telegram_id.is_not(None))
    
    result = await db.execute(query)
    user_ids = result.scalars().all()
    
    if not user_ids:
        raise HTTPException(status_code=400, detail="No hay usuarios que coincidan con los filtros seleccionados.")

    # 2. Crear registro de la tarea
    task = BulkNotificationTask(
        admin_id=admin.id,
        type=request.type,
        content={"message": request.message, "filters": request.filters.dict()},
        total_recipients=len(user_ids),
        status="pending"
    )
    db.add(task)
    await db.commit()
    await db.refresh(task)
    
    # 3. Disparar tarea Celery
    from app.workers.notification_tasks import send_bulk_notification
    send_bulk_notification.delay(task.id, list(user_ids), request.type, request.message)
    
    return ApiResponse(message="Envío masivo iniciado", data={"task_id": task.id})

@router.get("/tasks", response_model=ApiResponse)
async def get_recent_tasks(
    limit: int = 10,
    db: AsyncSession = Depends(get_db),
    admin: User = Depends(get_current_admin)
):
    """Obtiene el historial de tareas masivas recientes."""
    result = await db.execute(
        select(BulkNotificationTask).order_by(BulkNotificationTask.created_at.desc()).limit(limit)
    )
    tasks = result.scalars().all()
    return ApiResponse(data=tasks)


@router.get("/tasks/{task_id}", response_model=ApiResponse)
async def get_task_status(
    task_id: int,
    db: AsyncSession = Depends(get_db),
    admin: User = Depends(get_current_admin)
):
    """Obtiene el progreso en tiempo real de una tarea específica."""
    result = await db.execute(select(BulkNotificationTask).where(BulkNotificationTask.id == task_id))
    task = result.scalar_one_or_none()
    if not task:
        raise HTTPException(status_code=404, detail="Tarea no encontrada")
    return ApiResponse(data=task)

@router.get("/audiences", response_model=ApiResponse)
async def list_audience(
    limit: int = 50,
    offset: int = 0,
    roles: Optional[List[str]] = None,
    db: AsyncSession = Depends(get_db),
    admin: User = Depends(get_current_admin)
):
    """Lista los usuarios que tienen vinculado Telegram y sus preferencias."""
    query = select(User).where(User.telegram_id.is_not(None))
    
    if roles:
        query = query.where(User.role.in_(roles))
        
    query = query.order_by(User.created_at.desc()).limit(limit).offset(offset)
    
    result = await db.execute(query)
    users = result.scalars().all()
    
    # Formatear respuesta para el panel de admin
    audience_data = []
    for u in users:
        audience_data.append({
            "id": u.id,
            "username": u.username,
            "email": u.email,
            "telegram_id": u.telegram_id,
            "role": u.role,
            "tier": u.tier,
            "subscription_status": u.subscription_status,
            "telegram_prefs": u.telegram_prefs,
            "created_at": u.created_at
        })
        
    return ApiResponse(data=audience_data)
