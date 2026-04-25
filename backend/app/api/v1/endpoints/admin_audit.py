from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import text
from app.database import get_db
from app.api.v1.auth import get_current_user
from app.models.user import User
from datetime import date, timedelta
from typing import List, Optional

router = APIRouter()

async def get_admin_user(current_user: User = Depends(get_current_user)):
    if current_user.role != "admin":
        from fastapi import HTTPException
        raise HTTPException(status_code=403, detail="Not authorized")
    return current_user

@router.get("/kpis")
async def get_audit_kpis(
    date_from: date = Query(default_factory=lambda: date.today() - timedelta(days=30)),
    date_to: date = Query(default_factory=date.today),
    force_refresh: bool = Query(False),
    db: AsyncSession = Depends(get_db),
    admin: User = Depends(get_admin_user)
):
    """Obtiene los KPIs de auditoría desde la vista materializada."""
    
    if force_refresh:
        await db.execute(text("REFRESH MATERIALIZED VIEW CONCURRENTLY mv_audit_kpis_daily"))
        await db.commit()
    
    query = text("""
        SELECT 
            audit_date, 
            total_audited, 
            accuracy_pct, 
            avg_brier_score, 
            avg_calibration_error, 
            avg_pnl_unit
        FROM mv_audit_kpis_daily
        WHERE audit_date BETWEEN :date_from AND :date_to
        ORDER BY audit_date DESC
    """)
    
    result = await db.execute(query, {"date_from": date_from, "date_to": date_to})
    rows = result.mappings().all()
    
    return {
        "status": "success",
        "data": [dict(row) for row in rows]
    }

@router.get("/outliers")
async def get_audit_outliers(
    limit: int = Query(10, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
    admin: User = Depends(get_admin_user)
):
    """Identifica predicciones con métricas de error críticas."""
    query = text("""
        SELECT 
            pr.id,
            m.scheduled_at as match_date,
            t_home.name || ' vs ' || t_away.name as match_name,
            pr.predicted_outcome,
            pr.actual_outcome,
            pr.brier_score,
            pr.calibration_error
        FROM prediction_records pr
        JOIN matches m ON pr.match_id = m.id
        JOIN teams t_home ON m.home_team_id = t_home.id
        JOIN teams t_away ON m.away_team_id = t_away.id
        WHERE pr.brier_score > 0.35 OR pr.calibration_error > 0.20
        ORDER BY pr.brier_score DESC
        LIMIT :limit
    """)
    
    result = await db.execute(query, {"limit": limit})
    rows = result.mappings().all()
    
    return {
        "status": "success",
        "data": [dict(row) for row in rows]
    }
