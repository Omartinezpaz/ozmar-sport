# backend/app/ml/feature_engineering.py
"""
Funciones de utilidad para el cálculo de features del modelo ML.
"""
from __future__ import annotations

from typing import Optional

# ─── Constantes ───────────────────────────────────────────────────────────────

_RESULT_WEIGHTS: dict[str, float] = {
    'W': 1.0,
    'D': 0.5,
    'L': 0.0,
}

_RAINY_CONDITIONS = frozenset({'rain', 'snow', 'storm'})

_WEATHER_RAIN_FACTOR    = 0.8
_INJURY_IMPACT_PER_PLAYER = 0.2
_NEUTRAL_H2H            = 0.5
_DEFAULT_MOMENTUM       = 0.5


# ─── Features ─────────────────────────────────────────────────────────────────

def calculate_momentum(form_list: str, decay: float = 0.95) -> float:
    """
    Calcula el momentum de un equipo a partir de su racha de resultados.

    Args:
        form_list: Cadena de resultados recientes, más reciente al final.
                   Ej: 'WDLWW' → último resultado es 'W'.
        decay:     Factor de decaimiento exponencial (0–1). Valores más bajos
                   dan más peso a los partidos recientes.

    Returns:
        Score normalizado en [0, 1]. 0.5 indica forma neutral.
    """
    if not form_list:
        return _DEFAULT_MOMENTUM

    score  = 0.0
    weight = 1.0
    for result in reversed(form_list):
        score  += _RESULT_WEIGHTS.get(result, _DEFAULT_MOMENTUM) * weight
        weight *= decay

    return score / len(form_list)


def calculate_h2h_stats(home_team_id: int, away_team_id: int) -> float:
    """
    Calcula la ventaja histórica H2H del equipo local sobre el visitante.

    Returns:
        Float en [0, 1]. 0.5 = neutral (sin ventaja clara).

    TODO: reemplazar con consulta real a la tabla de partidos históricos.
    """
    return _NEUTRAL_H2H


def calculate_injury_impact(key_players_out: int) -> float:
    """
    Estima el impacto negativo de las lesiones sobre el rendimiento esperado.

    Args:
        key_players_out: Número de jugadores titulares ausentes.

    Returns:
        Factor en [0, 1]. 1.0 = impacto máximo (≥5 titulares fuera).
    """
    if key_players_out is None:
        return 0.0
    return min(1.0, key_players_out * _INJURY_IMPACT_PER_PLAYER)


def calculate_weather_factor(condition: Optional[str]) -> float:
    """
    Penalización por condiciones meteorológicas adversas.

    Afecta principalmente mercados de Over/Under y aumenta la probabilidad
    de empates de bajo marcador.

    Args:
        condition: Descripción de las condiciones ('rain', 'snow', 'storm', …).
                   None o string vacío → sin penalización.

    Returns:
        0.8 si hay lluvia/nieve/tormenta, 0.0 en caso contrario.

    TODO: integrar API meteorológica en tiempo real (OpenWeather / MET Norway).
    """
    if not condition:
        return 0.0
    lowered = condition.lower()
    return _WEATHER_RAIN_FACTOR if any(c in lowered for c in _RAINY_CONDITIONS) else 0.0
