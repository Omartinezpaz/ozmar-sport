from sqlalchemy import select, func, text, and_
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.user import User
from app.models.betting import BettingPick, BettingSlip
from app.models.match import Match
from app.models.team import Team
from app.models.bankroll import UserBankrollSettings
from app.schemas.profile import PerformanceMetrics, ROIDataPoint
from datetime import date, datetime, timedelta
import csv
import io

async def get_user_metrics(db: AsyncSession, user_id: int) -> PerformanceMetrics:
    # Obtener métricas de picks liquidados
    # Unimos BettingPick con BettingSlip para filtrar por user_id
    query = (
        select(
            func.count(BettingPick.id).label("total_picks"),
            func.sum(func.case((BettingPick.status == "won", 1), else_=0)).label("won_picks"),
            func.sum(
                func.case(
                    (BettingPick.status == "won", (BettingPick.actual_odds - 1) * BettingPick.suggested_stake), 
                    (BettingPick.status == "lost", -BettingPick.suggested_stake), 
                    else_=0
                )
            ).label("total_pnl"),
            func.avg(BettingPick.actual_odds).label("avg_odds")
        )
        .join(BettingSlip, BettingPick.slip_id == BettingSlip.id)
        .where(BettingSlip.user_id == user_id, BettingPick.status != "pending")
    )
    
    result = await db.execute(query)
    row = result.first()
    
    total = row.total_picks or 0
    won = row.won_picks or 0
    pnl = float(row.total_pnl or 0)
    avg_odds = float(row.avg_odds or 0)
    accuracy = (won / total * 100) if total > 0 else 0
    
    # Lógica de Tier (Role del usuario)
    user_res = await db.execute(select(User).where(User.id == user_id))
    user = user_res.scalar_one()
    tier = user.role.capitalize() if user.role else "Free"
        
    roi = (pnl / (total * 2.5)) * 100 if total > 0 else 0 # Asumiendo stake promedio de 2.5u para el cálculo
    
    return PerformanceMetrics(
        total_picks=total,
        won_picks=won,
        accuracy_rate=round(accuracy, 2),
        total_pnl=round(pnl, 2),
        roi_percentage=round(roi, 2),
        avg_odds=round(avg_odds, 2),
        current_tier=tier
    )

async def get_roi_history(db: AsyncSession, user_id: int, days: int = 30) -> list[ROIDataPoint]:
    cutoff = datetime.now() - timedelta(days=days)
    
    # Obtener bankroll inicial
    br_res = await db.execute(select(UserBankrollSettings).where(UserBankrollSettings.user_id == user_id))
    br_settings = br_res.scalar_one_or_none()
    initial_bankroll = float(br_settings.total_bankroll) if br_settings else 100.0
    
    # Agregación diaria
    query = text("""
        SELECT DATE(p.created_at) as day,
               SUM(CASE WHEN p.status='won' THEN (p.actual_odds-1)*p.suggested_stake 
                        WHEN p.status='lost' THEN -p.suggested_stake ELSE 0 END) as daily_pnl,
               COUNT(CASE WHEN p.status='won' THEN 1 END) * 100.0 / NULLIF(COUNT(*), 0) as day_accuracy
        FROM betting_picks p
        JOIN betting_slips s ON p.slip_id = s.id
        WHERE s.user_id = :uid AND p.created_at >= :cutoff AND p.status != 'pending'
        GROUP BY day ORDER BY day
    """)
    
    result = await db.execute(query, {"uid": user_id, "cutoff": cutoff})
    
    points = []
    running_bankroll = initial_bankroll
    for row in result:
        daily_pnl = float(row.daily_pnl or 0)
        running_bankroll += daily_pnl
        points.append(ROIDataPoint(
            date=row.day,
            bankroll=round(running_bankroll, 2),
            roi=round((running_bankroll - initial_bankroll) / initial_bankroll * 100, 2),
            accuracy=round(float(row.day_accuracy or 0), 2)
        ))
        
    # Si no hay datos, devolver punto inicial
    if not points:
        points.append(ROIDataPoint(
            date=date.today(),
            bankroll=initial_bankroll,
            roi=0,
            accuracy=0
        ))
        
    return points

def generate_pick_csv(db_result) -> str:
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["Fecha", "Partido", "Pick", "Cuota", "Stake", "Resultado", "PnL"])
    for row in db_result:
        writer.writerow([
            row.created_at.strftime("%Y-%m-%d") if row.created_at else "",
            row.match_name,
            row.selected_outcome,
            row.actual_odds,
            row.suggested_stake,
            row.status.upper(),
            round(row.pnl, 2)
        ])
    return output.getvalue()
