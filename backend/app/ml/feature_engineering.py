# backend/app/ml/feature_engineering.py
"""
Funciones de utilidad para el cálculo de características (features) del modelo ML.
"""
from typing import Optional

def calculate_momentum(form_list: str, decay: float = 0.95) -> float:
    """
    Calcula el momentum basado en una cadena de resultados (ej: 'WDLWW').
    """
    if not form_list:
        return 0.5
    
    weights = {
        'W': 1.0,
        'D': 0.5,
        'L': 0.0
    }
    
    score = 0.0
    weight = 1.0
    for result in reversed(form_list):
        score += weights.get(result, 0.5) * weight
        weight *= decay
        
    return score / (len(form_list) or 1)

def calculate_h2h_stats(home_team_id: str, away_team_id: str) -> float:
    """
    Calcula la ventaja histórica entre dos equipos.
    """
    # Mock: 0.5 es neutral
    return 0.5

def calculate_injury_impact(key_players_out: int) -> float:
    """
    Normaliza el impacto de las lesiones.
    """
    return min(1.0, key_players_out * 0.2)

def calculate_weather_factor(condition: Optional[str]) -> float:
    """
    Factor de lluvia/clima extremo (afecta Under/Over y empates).
    """
    rainy_conditions = ['rain', 'snow', 'storm']
    if condition and any(c in condition.lower() for c in rainy_conditions):
        return 0.8
    return 0.0
