"""
Ingeniería de Características para el Motor de IA.
"""
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, or_, and_
from app.models.match import Match
from app.models.team import Team
from typing import Dict, Any
import logging

logger = logging.getLogger(__name__)

class FeatureEngineer:
    def __init__(self, db: AsyncSession):
        self.db = db
    
    async def get_team_stats(self, team_id: int, before_date) -> Dict[str, float]:
        """Calcula promedios de goles para un equipo antes de una fecha dada."""
        # Últimos 5 partidos terminados
        stmt = (
            select(Match)
            .where(
                and_(
                    or_(Match.home_team_id == team_id, Match.away_team_id == team_id),
                    Match.status == "finished",
                    Match.scheduled_at < before_date
                )
            )
            .order_by(Match.scheduled_at.desc())
            .limit(5)
        )
        result = await self.db.execute(stmt)
        last_matches = result.scalars().all()
        
        if not last_matches:
            return {"avg_gf": 1.2, "avg_ga": 1.2, "games": 0}
            
        total_gf = 0
        total_ga = 0
        for m in last_matches:
            if m.home_team_id == team_id:
                total_gf += (m.score_home or 0)
                total_ga += (m.score_away or 0)
            else:
                total_gf += (m.score_away or 0)
                total_ga += (m.score_home or 0)
        
        n = len(last_matches)
        return {
            "avg_gf": round(total_gf / n, 2),
            "avg_ga": round(total_ga / n, 2),
            "games": n
        }

    async def build_match_features(self, match_id: int) -> Dict[str, Any]:
        """
        Obtiene los datos del partido y construye las características reales.
        """
        # Cargar el partido con sus relaciones
        from sqlalchemy.orm import selectinload
        stmt = (
            select(Match)
            .options(
                selectinload(Match.home_team), 
                selectinload(Match.away_team),
                selectinload(Match.competition)
            )
            .where(Match.id == match_id)
        )
        
        result = await self.db.execute(stmt)
        match = result.scalar_one_or_none()
        
        if not match:
            raise ValueError(f"Partido {match_id} no encontrado")
            
        home_stats = await self.get_team_stats(match.home_team_id, match.scheduled_at)
        away_stats = await self.get_team_stats(match.away_team_id, match.scheduled_at)
        
        return {
            'match_id': match.id,
            'home_team_name': match.home_team.name if match.home_team else "Local",
            'away_team_name': match.away_team.name if match.away_team else "Visitante",
            'league_name': match.competition.name if match.competition else "Competición",
            'home_team_id': match.home_team_id,
            'away_team_id': match.away_team_id,
            'competition_id': match.competition_id,
            'home_elo': match.home_team.elo_rating if match.home_team else 1500.0,
            'away_elo': match.away_team.elo_rating if match.away_team else 1500.0,
            'home_avg_gf': home_stats["avg_gf"],
            'home_avg_ga': home_stats["avg_ga"],
            'away_avg_gf': away_stats["avg_gf"],
            'away_avg_ga': away_stats["avg_ga"],
            'games_played_h': home_stats["games"],
            'games_played_a': away_stats["games"]
        }
