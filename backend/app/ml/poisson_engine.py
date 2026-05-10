"""
Motor de inferencia basado en el modelo Dixon-Coles.
"""
from __future__ import annotations

import logging
from typing import Any

from sqlalchemy import and_, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.ai.models import DixonColesModel, OutcomeProbabilities
from app.models.match import Match
from app.models.team import Team

logger = logging.getLogger(__name__)

# ─── Helpers ──────────────────────────────────────────────────────────────────

async def get_team_stats(session: AsyncSession, team_id: int, is_home: bool) -> dict[str, float]:
    """
    Calcula promedios de goles anotados y recibidos para un equipo en sus últimos 10 partidos.
    """
    col_gf      = Match.score_home    if is_home else Match.score_away
    col_ga      = Match.score_away    if is_home else Match.score_home
    team_filter = Match.home_team_id if is_home else Match.away_team_id
    
    # Subquery para obtener los últimos 10 partidos terminados
    subq = (
        select(col_gf.label("gf"), col_ga.label("ga"))
        .where(
            and_(
                team_filter == team_id,
                func.lower(Match.status).in_(['finished', 'ft', 'fsh', 'ended'])
            )
        )
        .order_by(Match.scheduled_at.desc())
        .limit(10)
        .subquery()
    )
    
    # Promedios del subconjunto
    stmt = select(
        func.avg(subq.c.gf).label("avg_gf"),
        func.avg(subq.c.ga).label("avg_ga")
    )
    
    result = await session.execute(stmt)
    row    = result.first()
    
    # Fallback realista basado en si es local o visitante
    return {
        "avg_gf": float(row.avg_gf) if row and row.avg_gf is not None else (1.3 if is_home else 1.1),
        "avg_ga": float(row.avg_ga) if row and row.avg_ga is not None else (1.1 if is_home else 1.4)
    }


# ─── Inferencia ───────────────────────────────────────────────────────────────

async def get_dixon_coles_probs(session: AsyncSession, match_id: int) -> OutcomeProbabilities:
    """
    Versión para inferencia basada en datos reales de la DB.
    """
    # 1. Obtener datos del partido
    stmt  = select(Match).where(Match.id == match_id)
    match = (await session.execute(stmt)).scalar_one_or_none()
    
    if not match:
        logger.warning("Match %d no encontrado, usando promedios base", match_id)
        return calculate_dixon_coles_probs(1.5, 1.2, 1.1, 1.4)

    # 2. Obtener ELO y Estadísticas
    stmt_home = select(Team).where(Team.id == match.home_team_id)
    stmt_away = select(Team).where(Team.id == match.away_team_id)
    
    home_team = (await session.execute(stmt_home)).scalar_one()
    away_team = (await session.execute(stmt_away)).scalar_one()
    
    home_stats = await get_team_stats(session, match.home_team_id, is_home=True)
    away_stats = await get_team_stats(session, match.away_team_id, is_home=False)

    # 3. Calcular Probabilidades
    from app.ai.models import get_dixon_coles_model
    model = get_dixon_coles_model()
    features = {
        'home_avg_gf': home_stats['avg_gf'],
        'home_avg_ga': home_stats['avg_ga'],
        'away_avg_gf': away_stats['avg_gf'],
        'away_avg_ga': away_stats['avg_ga'],
        'home_elo':    getattr(home_team, 'elo_rating', 1500.0),
        'away_elo':    getattr(away_team, 'elo_rating', 1500.0)
    }
    
    return model.predict_outcome_probs(features)


def calculate_dixon_coles_probs(
    home_goals_avg:    float, 
    away_goals_avg:    float, 
    home_conceded_avg: float, 
    away_conceded_avg: float,
    home_elo:          float = 1500.0,
    away_elo:          float = 1500.0
) -> OutcomeProbabilities:
    """
    Calcula probabilidades Dixon-Coles a partir de parámetros directos.
    """
    from app.ai.models import get_dixon_coles_model
    model = get_dixon_coles_model()
    features = {
        'home_avg_gf': home_goals_avg,
        'home_avg_ga': home_conceded_avg,
        'away_avg_gf': away_goals_avg,
        'away_avg_ga': away_conceded_avg,
        'home_elo':    home_elo,
        'away_elo':    away_elo
    }
    return model.predict_outcome_probs(features)
