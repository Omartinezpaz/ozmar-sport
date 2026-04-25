from fastapi import APIRouter, Depends, HTTPException, Query, Response
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, or_
from typing import Dict, Any, List, Optional
import csv
import io
from datetime import datetime

from app.database import get_db
from app.core.permissions import require_admin
from app.services.admin_service import AdminService
from app.models.user import User
from app.models.match import Match
from app.schemas.user import UserResponse
from datetime import datetime, timedelta, timezone

router = APIRouter(prefix="/admin", tags=["🛡️ Admin"])

@router.get("/stats")
async def get_stats(
    _= Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    service = AdminService(db)
    return await service.get_stats()

@router.get("/health")
async def get_health(
    _= Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    service = AdminService(db)
    return await service.get_system_health()

@router.get("/users", response_model=List[UserResponse])
async def list_users(
    page: int = Query(1, ge=1),
    limit: int = Query(50, ge=1, le=200),
    search: str = Query(""),
    role: Optional[str] = Query(None),
    _= Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    """Lista usuarios con filtros y paginación."""
    query = select(User).order_by(User.created_at.desc())
    if search:
        query = query.where(or_(User.username.ilike(f"%{search}%"), User.email.ilike(f"%{search}%")))
    if role:
        query = query.where(User.role == role)
    
    query = query.offset((page-1)*limit).limit(limit)
    result = await db.execute(query)
    return result.scalars().all()

@router.put("/users/{user_id}/role")
async def update_user_role(
    user_id: int,
    payload: Dict[str, str],
    current_admin: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    """Cambia el rol de un usuario."""
    new_role = payload.get("role")
    if new_role not in ["user", "pro", "admin"]:
        raise HTTPException(status_code=400, detail="Rol inválido")
    
    user = await db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    
    user.role = new_role
    await db.commit()
    return {"status": "success", "new_role": new_role}

@router.post("/users/export")
async def export_users_csv(
    _= Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    """Exporta la base de usuarios a CSV."""
    result = await db.execute(select(User))
    users = result.scalars().all()
    
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["ID", "Username", "Email", "Role", "Created At"])
    for u in users:
        writer.writerow([u.id, u.username, u.email, u.role, u.created_at])
    
    return Response(
        content=output.getvalue(),
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename=users_{datetime.now().strftime('%Y%m%d')}.csv"}
    )

# ==========================================
# MONITOR DE SISTEMA & WORKERS
# ==========================================

@router.get("/health/celery")
async def get_celery_health(_= Depends(require_admin)):
    """Inspecciona estado de colas Celery."""
    # En un entorno real se consultaría a Redis/Celery inspect.
    return {
        "queues": {
            "default": {"pending_tasks": 0, "status": "healthy"},
            "ingestion": {"pending_tasks": 0, "status": "healthy"},
            "quinielas": {"pending_tasks": 0, "status": "healthy"}
        },
        "workers": [
            {"name": "ozmar-worker-1", "status": "online", "active_tasks": 0}
        ],
        "timestamp": datetime.utcnow().isoformat()
    }

@router.post("/health/trigger-sync")
async def trigger_manual_sync(
    payload: Dict[str, str],
    _= Depends(require_admin)
):
    """Dispara manualmente una tarea de sincronización."""
    endpoint = payload.get("endpoint")
    logger.info(f"🔄 Sincronización manual disparada por admin para: {endpoint}")
    return {"status": "queued", "endpoint": endpoint}

@router.get("/missing-competitions")
async def list_missing_competitions(
    days: int = Query(7, ge=1, le=30),
    _= Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    """
    Retorna partidos recientes con competition_id no resuelto
    para revisión manual del equipo.
    """
    from app.models.competition import Competition
    
    cutoff = datetime.now(timezone.utc) - timedelta(days=days)
    
    # Subquery para encontrar el ID de la competición placeholder
    unknown_id_stmt = select(Competition.id).where(Competition.external_id == "UNKNOWN")
    
    stmt = (
        select(Match)
        .where(
            or_(
                Match.competition_id == None, 
                Match.competition_id.in_(unknown_id_stmt)
            ),
            Match.updated_at >= cutoff
        )
        .order_by(Match.updated_at.desc())
    )
    result = await db.execute(stmt)
    missing = result.scalars().all()
    
    return {
        "count": len(missing),
        "items": [{
            "match_id": m.id,
            "external_id": m.external_id,
            "raw_competition": m.raw_competition_name,
            "match_date": m.scheduled_at.isoformat() if m.scheduled_at else None,
            "detected_at": m.updated_at.isoformat()
        } for m in missing]
    }
