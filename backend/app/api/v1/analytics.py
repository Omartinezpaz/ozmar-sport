from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.services.analytics_engine import UserAnalyticsService
from typing import Optional, Literal

router = APIRouter()

@router.get("/user")
async def get_user_analytics(
    period: Literal['week', 'month', 'quarter', 'all'] = 'month',
    league: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Obtiene las métricas de rendimiento para el usuario autenticado.
    Acceso limitado: Pro/Elite ven métricas avanzadas, Free ven métricas básicas.
    """
    service = UserAnalyticsService(db)
    metrics = await service.get_user_performance_metrics(
        user_id=current_user.id,
        period=period,
        league=league
    )
    
    # Lógica de tier: Ofuscar métricas avanzadas para usuarios Free
    if current_user.role == 'free':
        # Permitir solo métricas básicas
        allowed_keys = ['total_picks', 'wins', 'losses', 'win_rate', 'period', 'league', 'calculated_at']
        metrics = {k: v for k, v in metrics.items() if k in allowed_keys}
        metrics['roi_locked'] = True
        metrics['sharpe_locked'] = True
    
    return metrics

@router.get("/benchmarks/{league_name}")
async def get_league_benchmarks(
    league_name: str,
    period: Literal['week', 'month', 'quarter', 'all'] = 'month',
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Obtiene los benchmarks de la plataforma para una liga específica.
    """
    service = UserAnalyticsService(db)
    # Por ahora devolvemos datos agregados públicos o simulados hasta que las 
    # vistas materializadas de benchmarks estén listas.
    return {
        "league": league_name,
        "period": period,
        "platform_avg_roi": 8.5,
        "platform_win_rate": 54.2,
        "top_10_threshold": 18.4
    }

@router.get("/timeseries")
async def get_analytics_timeseries(
    period: Literal['week', 'month', 'quarter', 'all'] = 'month',
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Retorna datos de series temporales para gráficos (ROI, EV acumulado).
    Real: Agrupa predicciones liquidadas por día.
    """
    if current_user.role == 'free':
        raise HTTPException(status_code=403, detail="Los gráficos avanzados requieren plan PRO")
    
    days = 7 if period == 'week' else (30 if period == 'month' else (90 if period == 'quarter' else 365))
    service = UserAnalyticsService(db)
    return await service.get_roi_time_series(user_id=current_user.id, days=days)

@router.get("/team/{team_id}/goal-timing")
async def get_team_goal_timing(
    team_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Retorna el análisis temporal de goles (Heatmap) para un equipo.
    Real: Consulta la tabla goal_events.
    """
    if current_user.role == 'free':
        raise HTTPException(status_code=403, detail="Esta función avanzada requiere plan PRO o ELITE")
        
    service = UserAnalyticsService(db)
    return await service.get_goal_timing_analysis(team_id=team_id)

@router.get("/h2h")
async def get_head_to_head(
    team_a_id: int,
    team_b_id: int,
    limit: int = 10,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Obtiene el historial Head-to-Head (H2H) detallado entre dos equipos
    utilizando la vista materializada mv_team_h2h_detailed.
    """
    # Ordenar IDs para coincidir con la lógica de la vista (t1.id < t2.id)
    t1_id, t2_id = min(team_a_id, team_b_id), max(team_a_id, team_b_id)
    
    from sqlalchemy import text
    import json
    
    query = text("""
        SELECT 
            team_a_id, team_b_id, team_a_name, team_b_name,
            total_matches, team_a_wins_home, team_a_wins_away,
            team_a_avg_goals_home, team_a_avg_goals_away,
            last_matches
        FROM mv_team_h2h_detailed
        WHERE team_a_id = :t1_id AND team_b_id = :t2_id
    """)
    
    result = await db.execute(query, {"t1_id": t1_id, "t2_id": t2_id})
    row = result.fetchone()
    
    if not row:
        return {
            "summary": {"total_matches": 0, "team_a_wins": 0, "team_b_wins": 0, "draws": 0},
            "recent_matches": [],
            "trends": {"insight": "No hay registro de enfrentamientos previos."}
        }
    
    # Mapeo manual del row
    r_dict = row._asdict()
    last_matches = r_dict["last_matches"]
    if isinstance(last_matches, str):
        last_matches = json.loads(last_matches)
        
    t1_wins = r_dict["team_a_wins_home"] + r_dict["team_a_wins_away"]
    draws = sum(1 for m in last_matches if m.get("winner") == "draw")
    t2_wins = r_dict["total_matches"] - t1_wins - draws
    
    return {
        "summary": {
            "team_a_name": r_dict["team_a_name"] if team_a_id == t1_id else r_dict["team_b_name"],
            "team_b_name": r_dict["team_b_name"] if team_a_id == t1_id else r_dict["team_a_name"],
            "total_matches": r_dict["total_matches"],
            "team_a_wins": t1_wins if team_a_id == t1_id else t2_wins,
            "team_b_wins": t2_wins if team_a_id == t1_id else t1_wins,
            "draws": draws,
            "team_a_avg_goals": round(float(r_dict["team_a_avg_goals_home"] or 0), 2) if team_a_id == t1_id else 0,
            "team_b_avg_goals": round(float(r_dict["team_a_avg_goals_away"] or 0), 2) if team_b_id == t1_id else 0
        },
        "recent_matches": last_matches[:limit],
        "trends": {"insight": "Historial real basado en enfrentamientos directos."}
    }

@router.get("/player/{player_id}/performance")
async def get_player_performance(
    player_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Obtiene el resumen de desempeño de un jugador (xG, xA, minutos)
    en sus últimos partidos, junto con promedios generales.
    """
    if current_user.role == 'free':
        raise HTTPException(status_code=403, detail="El análisis de jugadores es exclusivo para usuarios PRO o ELITE")
        
    from sqlalchemy import text
    # Consulta optimizada para traer los últimos 5 partidos y calcular promedios
    query = text("""
        WITH recent_performances AS (
          SELECT 
            pp.minutes_played,
            pp.goals,
            pp.assists,
            pp.xg,
            pp.passes_completed,
            pp.passes_attempted,
            m.scheduled_at,
            m.score_home,
            m.score_away,
            home.name as home_name,
            away.name as away_name
          FROM player_performances pp
          JOIN matches m ON pp.match_id = m.id
          JOIN teams home ON m.home_team_id = home.id
          JOIN teams away ON m.away_team_id = away.id
          WHERE pp.player_id = :player_id
            AND m.status = 'finished'
          ORDER BY m.scheduled_at DESC
          LIMIT 5
        )
        SELECT 
          json_agg(row_to_json(recent_performances)) as last_5_matches,
          AVG(minutes_played) as avg_minutes,
          AVG(goals) as avg_goals,
          AVG(xg) as avg_xg,
          SUM(passes_completed) as sum_passes_comp,
          SUM(passes_attempted) as sum_passes_att
        FROM recent_performances;
    """)
    
    result = db.execute(query, {"player_id": player_id}).fetchone()
    
    if not result or not result[0]:
        # Fallback Mock Data para demostración de UI si la base de datos está vacía
        return {
            "player_id": player_id,
            "player_info": {
                "name": "Erling Haaland",
                "position": "Delantero",
                "team": "Manchester City",
                "avatar": "https://api.ozmar-sports.com/avatars/haaland.png"
            },
            "averages": {
                "avg_minutes": 88,
                "avg_goals": 1.2,
                "avg_xg": 0.95,
                "pass_accuracy": 78.5
            },
            "form_trend": "hot",
            "last_matches": [
                {"fixture": "Man City vs Arsenal", "goals": 1, "xg": 0.8},
                {"fixture": "Man City vs Nott Forest", "goals": 2, "xg": 1.4},
                {"fixture": "Man City vs West Ham", "goals": 1, "xg": 0.9}
            ]
        }
        
    r_dict = result._mapping
    passes_comp = r_dict["sum_passes_comp"] or 0
    passes_att = r_dict["sum_passes_att"] or 1
    
    avg_goals = float(r_dict["avg_goals"] or 0)
    
    form_trend = 'hot' if avg_goals > 0.5 else ('cold' if avg_goals < 0.2 else 'stable')
    
    last_matches_formatted = []
    for m in (r_dict["last_5_matches"] or []):
        last_matches_formatted.append({
            "fixture": f"{m['home_name']} vs {m['away_name']}",
            "goals": m['goals'],
            "xg": float(m['xg'] or 0)
        })
        
    return {
        "player_id": player_id,
        "player_info": {
            "name": f"Jugador #{player_id}",
            "position": "Desconocido",
            "team": "Desconocido",
            "avatar": ""
        },
        "averages": {
            "avg_minutes": int(r_dict["avg_minutes"] or 0),
            "avg_goals": round(avg_goals, 2),
            "avg_xg": round(float(r_dict["avg_xg"] or 0), 2),
            "pass_accuracy": round((passes_comp / passes_att) * 100, 1) if passes_att > 0 else 0
        },
        "form_trend": form_trend,
        "last_matches": last_matches_formatted
    }


