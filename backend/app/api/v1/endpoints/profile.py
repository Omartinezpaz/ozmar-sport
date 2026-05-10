from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, text
from app.database import get_db
from app.models.user import User
from app.api.v1.auth import get_current_user
from app.services.profile_service import get_user_metrics, get_roi_history, generate_pick_csv
from app.schemas.profile import UserProfileResponse, ROIDataPoint
from fastapi.responses import Response
from datetime import datetime
from app.schemas.responses import ApiResponse

router = APIRouter()

@router.get("/profile", response_model=ApiResponse[UserProfileResponse])
async def get_profile(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Obtiene el perfil extendido con métricas de rendimiento."""
    # Cargamos bankroll settings explícitamente para evitar problemas async con relaciones
    from app.models.bankroll import UserBankrollSettings
    br_res = await db.execute(select(UserBankrollSettings).where(UserBankrollSettings.user_id == current_user.id))
    br_settings = br_res.scalar_one_or_none()
    
    metrics = await get_user_metrics(db, current_user.id)
    return ApiResponse(data=UserProfileResponse(
        user_id=str(current_user.id),
        email=current_user.email,
        display_name=f"{current_user.first_name or ''} {current_user.last_name or ''}".strip() or current_user.username,
        bankroll_settings={
            "unit": "u", 
            "currency": "Units",
            "total": float(br_settings.total_bankroll) if br_settings else 100.0
        },
        metrics=metrics,
        created_at=current_user.created_at.isoformat()
    ))

@router.get("/roi-history", response_model=ApiResponse[list[ROIDataPoint]])
async def get_roi_history_api(
    period: str = Query("30d", regex="^(7d|30d|90d|1y)$"),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Historial de ROI para gráficos."""
    days_map = {"7d": 7, "30d": 30, "90d": 90, "1y": 365}
    history = await get_roi_history(db, current_user.id, days_map[period])
    return ApiResponse(data=history)

@router.get("/picks/export")
async def export_picks_csv_api(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Exporta el historial de picks en formato CSV."""
    query = text("""
        SELECT p.created_at, 
               CONCAT(t_home.name, ' vs ', t_away.name) as match_name,
               p.selected_outcome, p.actual_odds, p.suggested_stake, p.status,
               CASE WHEN p.status='won' THEN (p.actual_odds-1)*p.suggested_stake 
                    WHEN p.status='lost' THEN -p.suggested_stake ELSE 0 END as pnl
        FROM betting_picks p
        JOIN matches m ON p.match_id = m.id
        JOIN teams t_home ON m.home_team_id = t_home.id
        JOIN teams t_away ON m.away_team_id = t_away.id
        JOIN betting_slips s ON p.slip_id = s.id
        WHERE s.user_id = :uid AND p.status != 'pending'
        ORDER BY p.created_at DESC
    """)
    result = await db.execute(query, {"uid": current_user.id})
    csv_content = generate_pick_csv(result.fetchall())
    
    return Response(
        content=csv_content,
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename=ozmar_roi_audit_{datetime.now().strftime('%Y%m%d')}.csv"}
    )
