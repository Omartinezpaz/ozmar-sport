"""
Ingeniería de características para el Motor de IA.
"""
from __future__ import annotations

import asyncio
import logging
from datetime import datetime
from dataclasses import dataclass, field
from typing import Any

from sqlalchemy import and_, or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.match import Match
from app.models.odds import MatchOdds
from app.ml.feature_engineering import (
    calculate_momentum,
    calculate_h2h_stats,
    calculate_injury_impact,
    calculate_weather_factor,
)

logger = logging.getLogger(__name__)

# ─── Tipos ────────────────────────────────────────────────────────────────────

TeamStats = dict[str, Any]

@dataclass
class MatchFeatures:
    """Contenedor de datos para el pipeline de IA."""
    # Identidad
    match_id:       int
    home_team_id:   int
    away_team_id:   int
    competition_id: int

    # Nombres
    home_team_name: str
    away_team_name: str
    league_name:    str

    # ELO
    home_elo: float
    away_elo: float

    # Forma reciente
    home_avg_gf:    float
    home_avg_ga:    float
    away_avg_gf:    float
    away_avg_ga:    float
    games_played_h: int
    games_played_a: int

    # Cuotas (Market Data)
    home_odds: float = 2.0
    draw_odds: float = 3.2
    away_odds: float = 3.0

    # Contexto Avanzado
    momentum_home:  float = 0.5
    momentum_away:  float = 0.5
    h2h_advantage:  float = 0.5
    injury_home:    float = 0.1
    injury_away:    float = 0.1
    days_rest_h:    float = 3.0
    days_rest_a:    float = 3.0
    is_derby:       bool  = False
    weather_factor: float = 0.0

    scheduled_at: datetime | None = field(default=None)

    def to_dict(self) -> dict[str, Any]:
        """Conversión a dict para modelos que no soportan objetos (XGBoost)."""
        return {
            'home_elo':       self.home_elo,
            'away_elo':       self.away_elo,
            'home_avg_gf':    self.home_avg_gf,
            'home_avg_ga':    self.home_avg_ga,
            'away_avg_gf':    self.away_avg_gf,
            'away_avg_ga':    self.away_avg_ga,
            'implied_prob_h': 1.0 / self.home_odds if self.home_odds > 0 else 0.5,
            'implied_prob_a': 1.0 / self.away_odds if self.away_odds > 0 else 0.3,
        }

# ─── Constantes ───────────────────────────────────────────────────────────────

_FORM_WINDOW     = 5      # Número de partidos recientes a considerar
_DEFAULT_ELO     = 1500.0
_DEFAULT_AVG_GF  = 1.2
_DEFAULT_AVG_GA  = 1.2

_DEFAULT_TEAM_STATS: TeamStats = {
    'avg_gf':        _DEFAULT_AVG_GF,
    'avg_ga':        _DEFAULT_AVG_GA,
    'games':         0,
    'form':          "",
    'last_match_at': None,
}


# ─── FeatureEngineer ──────────────────────────────────────────────────────────

class FeatureEngineer:
    """Extrae y construye las features necesarias para el motor híbrido."""

    def __init__(self, db: AsyncSession) -> None:
        self.db = db

    # ── API pública ───────────────────────────────────────────────────────────

    async def get_team_stats(
        self,
        team_id:     int,
        before_date: datetime,
    ) -> TeamStats:
        """
        Calcula promedios de goles (GF/GA) para un equipo en sus últimos
        _FORM_WINDOW partidos finalizados antes de before_date.

        Returns:
            {'avg_gf': float, 'avg_ga': float, 'games': int}
            Si no hay partidos, devuelve los valores por defecto.
        """
        stmt = (
            select(Match)
            .where(
                and_(
                    or_(
                        Match.home_team_id == team_id,
                        Match.away_team_id == team_id,
                    ),
                    Match.status.in_(['finished', 'FT', 'ft', 'fsh', 'ended', 'Ended']),
                    Match.score_home.is_not(None),
                    Match.score_away.is_not(None),
                    Match.scheduled_at < before_date,
                )
            )
            .order_by(Match.scheduled_at.desc())
            .limit(_FORM_WINDOW)
        )
        result  = await self.db.execute(stmt)
        matches = result.scalars().all()

        if not matches:
            return dict(_DEFAULT_TEAM_STATS)

        total_gf  = 0
        total_ga  = 0
        form_list = []
        last_date = None

        for i, m in enumerate(matches):
            if i == 0:
                last_date = m.scheduled_at
            
            res = m.result # '1', 'X', '2'
            if m.home_team_id == team_id:
                total_gf += m.score_home or 0
                total_ga += m.score_away or 0
                if res == '1': form_list.append('W')
                elif res == 'X': form_list.append('D')
                else: form_list.append('L')
            else:
                total_gf += m.score_away or 0
                total_ga += m.score_home or 0
                if res == '2': form_list.append('W')
                elif res == 'X': form_list.append('D')
                else: form_list.append('L')

        n = len(matches)
        return {
            'avg_gf':        round(total_gf / n, 2),
            'avg_ga':        round(total_ga / n, 2),
            'games':         n,
            'form':          "".join(reversed(form_list)),
            'last_match_at': last_date,
        }

    async def build_match_features(self, match_id: int) -> MatchFeatures:
        """
        Carga el partido y construye el vector de features para el pipeline.

        Raises:
            ValueError: si el match_id no existe en la base de datos.
        """
        # 1. Cargar match y sus cuotas activas
        match = await self._load_match(match_id)
        odds  = await self._load_active_odds(match_id)

        # 2. Obtener estadísticas en paralelo
        home_stats, away_stats = await self._fetch_team_stats(match)

        return MatchFeatures(
            # Identidad
            match_id       = match.id,
            home_team_id   = match.home_team_id,
            away_team_id   = match.away_team_id,
            competition_id = match.competition_id,

            # Nombres
            home_team_name = _team_name(match.home_team, 'Local'),
            away_team_name = _team_name(match.away_team, 'Visitante'),
            league_name    = match.competition.name if match.competition else 'Competición',

            # ELO
            home_elo = _elo(match.home_team),
            away_elo = _elo(match.away_team),

            # Forma reciente
            home_avg_gf    = home_stats['avg_gf'],
            home_avg_ga    = home_stats['avg_ga'],
            away_avg_gf    = away_stats['avg_gf'],
            away_avg_ga    = away_stats['avg_ga'],
            games_played_h = home_stats['games'],
            games_played_a = away_stats['games'],

            # Cuotas
            home_odds = odds.home_odds if odds else 2.0,
            draw_odds = odds.draw_odds if odds else 3.2,
            away_odds = odds.away_odds if odds else 3.0,

            # Contexto
            scheduled_at   = match.scheduled_at,
            is_derby       = False, # TODO: implementar detección por rivalidad
            momentum_home  = calculate_momentum(home_stats['form']),
            momentum_away  = calculate_momentum(away_stats['form']),
            h2h_advantage  = await self._calculate_h2h(match),
            injury_home    = 0.1,   # TODO: integrar de match.raw_data
            injury_away    = 0.1,
            days_rest_h    = self._calculate_days_rest(match.scheduled_at, home_stats['last_match_at']),
            days_rest_a    = self._calculate_days_rest(match.scheduled_at, away_stats['last_match_at']),
            weather_factor = calculate_weather_factor(match.raw_data.get('weather') if match.raw_data else None),
        )

    # ── Internos ──────────────────────────────────────────────────────────────

    async def _load_match(self, match_id: int) -> Match:
        stmt = (
            select(Match)
            .options(
                selectinload(Match.home_team),
                selectinload(Match.away_team),
                selectinload(Match.competition),
            )
            .where(Match.id == match_id)
        )
        result = await self.db.execute(stmt)
        match  = result.scalar_one_or_none()

        if match is None:
            raise ValueError(f"Partido id={match_id} no encontrado")
        return match

    async def _load_active_odds(self, match_id: int) -> MatchOdds | None:
        """Busca las cuotas activas más recientes para el partido."""
        stmt = (
            select(MatchOdds)
            .where(and_(MatchOdds.match_id == match_id, MatchOdds.is_active == True))
            .order_by(MatchOdds.last_updated.desc())
            .limit(1)
        )
        result = await self.db.execute(stmt)
        return result.scalar_one_or_none()

    async def _fetch_team_stats(
        self, match: Match
    ) -> tuple[TeamStats, TeamStats]:
        """Obtiene stats de ambos equipos en paralelo."""
        home_task = self.get_team_stats(match.home_team_id, match.scheduled_at)
        away_task = self.get_team_stats(match.away_team_id, match.scheduled_at)
        return await asyncio.gather(home_task, away_task)

    async def _calculate_h2h(self, match: Match) -> float:
        """Carga históricos directos y calcula ventaja."""
        # Por ahora usamos el helper mock, pero preparado para consulta
        return calculate_h2h_stats(match.home_team_id, match.away_team_id)

    def _calculate_days_rest(self, current: datetime, last: datetime | None) -> float:
        """Calcula días de descanso entre partidos."""
        if not last or not current:
            return 7.0 # Valor por defecto (una semana)
        delta = current - last
        return max(0.0, round(delta.total_seconds() / 86400, 1))


# ─── Helpers de módulo ────────────────────────────────────────────────────────

def _team_name(team: Any, fallback: str) -> str:
    return team.name if team else fallback


def _elo(team: Any) -> float:
    return float(team.elo_rating) if team else _DEFAULT_ELO
