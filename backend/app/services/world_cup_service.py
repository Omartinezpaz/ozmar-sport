import logging
from datetime import datetime
from typing import List, Dict, Any
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.team import Team
from app.models.competition import Competition
from app.schemas.world_cup import WorldCupChampionResponse, TeamChampionOdd

logger = logging.getLogger(__name__)

class WorldCupService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_champion_predictions(self) -> WorldCupChampionResponse:
        """
        Calcula las probabilidades de campeón del mundo basadas en ELO y métricas de equipo.
        Utiliza una distribución softmax sobre los ratings ELO para normalizar probabilidades.
        """
        # 1. Obtener equipos nacionales activos
        stmt = select(Team).where(Team.is_national == True, Team.is_active == True).order_by(Team.elo_rating.desc())
        result = await self.db.execute(stmt)
        teams = result.scalars().all()

        if not teams:
            return WorldCupChampionResponse(last_updated=datetime.now().isoformat(), predictions=[])

        # 2. Calcular probabilidades usando Softmax sobre ELO
        # La fórmula: P(i) = exp(ELO_i / K) / sum(exp(ELO_j / K))
        # K es un factor de escala (e.g., 180) para ajustar la dispersión
        K = 180.0
        
        # Estabilización numérica (restar el max ELO)
        max_elo = teams[0].elo_rating
        
        try:
            import numpy as np
            exps = np.exp([(t.elo_rating - max_elo) / K for t in teams])
            total_exp = np.sum(exps)
            probs = exps / total_exp
        except ImportError:
            import math
            exps = [math.exp((t.elo_rating - max_elo) / K) for t in teams]
            total_exp = sum(exps)
            probs = [e / total_exp for e in exps]

        predictions = []
        for i, team in enumerate(teams):
            prob = float(probs[i])
            if prob < 0.001: continue # Filtrar ruidos
            
            predictions.append(TeamChampionOdd(
                team_id=team.id,
                team_name=team.name,
                team_slug=team.slug or "",
                logo_url=team.logo_url,
                probability=round(prob, 4),
                odds=round(1.0 / prob, 2) if prob > 0 else 999.0
            ))

        return WorldCupChampionResponse(
            last_updated=datetime.now().isoformat(),
            predictions=predictions[:20] # Top 20 favoritos
        )
