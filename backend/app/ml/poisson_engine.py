# backend/app/ml/poisson_engine.py
"""
Wrapper para el motor estadístico Dixon-Coles.
Adapta las interfaces del modelo AI original para el pipeline de entrenamiento.
"""
from app.ai.models import DixonColesModel
from typing import Dict

def calculate_dixon_coles_probs(
    home_goals_avg: float, 
    away_goals_avg: float, 
    home_conceded_avg: float, 
    away_conceded_avg: float,
    home_elo: float = 1500.0,
    away_elo: float = 1500.0
) -> Dict:
    """
    Calcula probabilidades 1X2 y marcadores usando Dixon-Coles.
    """
    model = DixonColesModel()
    features = {
        'home_avg_gf': home_goals_avg,
        'home_avg_ga': home_conceded_avg,
        'away_avg_gf': away_goals_avg,
        'away_avg_ga': away_conceded_avg,
        'home_elo': home_elo,
        'away_elo': away_elo
    }
    
    return model.predict_outcome_probs(features)

def get_dixon_coles_probs(match_id: str) -> Dict:
    """
    Versión para inferencia rápida basada en ID de partido.
    En producción real, esto debería extraer estadísticas de la DB.
    """
    # Fallback con promedios típicos de liga
    return calculate_dixon_coles_probs(1.5, 1.2, 1.1, 1.4)

