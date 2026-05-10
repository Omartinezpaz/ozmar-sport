"""
Servicio para la gestión y actualización del Sistema ELO de equipos.
"""
import math
import logging
from typing import Tuple
from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.team import Team
from app.models.match import Match

logger = logging.getLogger(__name__)

class EloService:
    # K-Factor depende de la importancia de la competición (Draft técnico)
    K_FACTORS = {
        "world_cup": 60,
        "champions_league": 50,
        "first_division": 32,
        "friendly": 16,
        "default": 24
    }

    @staticmethod
    def calculate_expected_score(rating_a: float, rating_b: float) -> float:
        """Calcula el resultado esperado (0 a 1) para el equipo A."""
        return 1 / (1 + 10 ** ((rating_b - rating_a) / 400))

    @classmethod
    async def update_elo_after_match(cls, db: AsyncSession, match: Match):
        """
        Calcula y aplica el nuevo ELO para ambos equipos tras un partido finalizado.
        """
        if match.status != "finished":
            return

        home_team = await db.get(Team, match.home_team_id)
        away_team = await db.get(Team, match.away_team_id)

        if not home_team or not away_team:
            logger.error(f"❌ No se pudieron cargar los equipos para el cálculo ELO del partido {match.id}")
            return

        if match.score_home is None or match.score_away is None:
            logger.warning(f"⚠️ No se puede calcular ELO para el partido {match.id}: Score es None ({match.score_home}-{match.score_away})")
            return

        # 1. Determinar resultado real (S)
        # S = 1 (Victoria), 0.5 (Empate), 0 (Derrota)
        if match.score_home > match.score_away:
            s_home, s_away = 1.0, 0.0
        elif match.score_home < match.score_away:
            s_home, s_away = 0.0, 1.0
        else:
            s_home, s_away = 0.5, 0.5

        # 2. Calcular puntuaciones esperadas (E)
        # Añadimos ventaja de campo al ELO local para el cálculo de expectativa (típico +100)
        e_home = cls.calculate_expected_score(home_team.elo_rating + 100, away_team.elo_rating)
        e_away = 1 - e_home

        # 3. Determinar K-Factor (basado en competición si estuviera disponible, por ahora default)
        k = cls.K_FACTORS["default"]
        
        # 4. Calcular variaciones
        # Bonus por margen de victoria (opcional en ELO avanzado, mantenemos simple v1)
        score_diff = abs(match.score_home - match.score_away)
        g_factor = 1.0
        if score_diff == 2: g_factor = 1.5
        elif score_diff >= 3: g_factor = 1.75 + (score_diff - 3) / 8
        
        delta_home = k * g_factor * (s_home - e_home)
        delta_away = k * g_factor * (s_away - e_away)

        # 5. Aplicar cambios
        old_h, old_a = home_team.elo_rating, away_team.elo_rating
        home_team.elo_rating += delta_home
        away_team.elo_rating += delta_away

        logger.info(
            f"📈 ELO Update Match {match.id}: "
            f"{home_team.name} ({old_h:.0f} -> {home_team.elo_rating:.0f}, Δ={delta_home:+.1f}) | "
            f"{away_team.name} ({old_a:.0f} -> {away_team.elo_rating:.0f}, Δ={delta_away:+.1f})"
        )
        
        # Opcional: Persistir auditoría si tuviéramos tabla elo_history
