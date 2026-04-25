from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from app.database import get_db
from app.models.value_bet import DetectedValueBet, ValueBetScan
from app.models.advanced_metrics import ConfirmedLineup, PlayerXGStats
from app.schemas.responses import ApiResponse
from app.api.v1.auth import get_current_user
from app.models.user import User
from app.services.bankroll_service import BankrollService
from app.services.kelly_engine import KellyStakeCalculator
from app.services.value_bet_engine import ValueBetEngine
from typing import Optional

router = APIRouter()

@router.get("/active", response_model=ApiResponse)
async def get_active_value_bets(
    league: Optional[str] = Query(None),
    min_ev: float = Query(0.0),
    min_odds: float = Query(1.0),
    max_odds: Optional[float] = Query(None),
    lineup_confirmed: bool = Query(False),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Obtiene las oportunidades de valor detectadas recientemente con filtros."""
    # Solo usuarios PRO/ELITE pueden ver todas las value bets
    limit = 15 if current_user.role in ['pro', 'elite', 'admin'] else 3
    
    # NUEVO: Usar el servicio de filtrado
    bets = await ValueBetEngine.get_filtered_active_bets(
        db=db,
        league=league,
        min_ev=min_ev,
        min_odds=min_odds,
        max_odds=max_odds,
        lineup_confirmed=lineup_confirmed,
        limit=limit
    )
    
    # Obtener el último escaneo para el timestamp global del radar
    latest_scan = await db.scalar(
        select(ValueBetScan).order_by(desc(ValueBetScan.scan_timestamp)).limit(1)
    )
    
    if not latest_scan and not bets:
        return ApiResponse(data={"bets": [], "scan": None})

    # Obtener preferencias de bankroll del usuario
    bankroll_settings = await BankrollService.get_or_create_settings(db, current_user.id)
    
    # Formatear para el frontend
    formatted_bets = []
    for bet in bets:
        formatted_bets.append({
            "id": bet.id,
            "match_id": bet.match_id,
            "teams": bet.match_name or (f"{bet.match.home_team.name} vs {bet.match.away_team.name}" if bet.match else "Unknown"),
            "competition": bet.league or (bet.match.competition.name if bet.match and bet.match.competition else "Unknown"),
            "pick": bet.selected_outcome,
            "market_odds": bet.market_odds,
            "model_prob": round(bet.ia_probability * 100, 2),
            "ev": round(bet.calculated_ev * 100, 2),
            "status": bet.status,
            "created_at": bet.created_at,
            "advanced_context": {
                "lineup_confirmed": bet.lineup_confirmed,
                "confirmed_at": bet.created_at if bet.lineup_confirmed else None,
                "xg_advantage": 0.25 if bet.lineup_confirmed else 0.0 # Simulado
            },
            "staking": KellyStakeCalculator.calculate_stake(
                ev=bet.calculated_ev,
                odds=bet.market_odds,
                bankroll=float(bankroll_settings.total_bankroll),
                strategy=bankroll_settings.k_strategy,
                max_stake_pct=float(bankroll_settings.max_stake_pct),
                min_stake_units=float(bankroll_settings.min_stake_units)
            )
        })
        
    return ApiResponse(data={
        "bets": formatted_bets,
        "scan": {
            "id": latest_scan.id,
            "timestamp": latest_scan.scan_timestamp,
            "avg_ev": round(latest_scan.avg_ev * 100, 2)
        },
        "is_limited": current_user.role not in ['pro', 'elite', 'admin']
    })
