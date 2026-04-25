"""
Modelo estadístico basado en Dixon-Coles y Sistema ELO.
"""
import numpy as np
from scipy.stats import poisson
from scipy.optimize import minimize
import pandas as pd
from typing import Tuple, Dict

class DixonColesModel:
    def __init__(self):
        self.home_advantage = 0.25 # Factor campo base
        self.rho = -0.13 # Constante de des-correlación (ajuste para 0-0, 1-1, etc)
    
    def predict_goals(self, features: Dict) -> Tuple[float, float]:
        """
        Calcula Lambdas (goles esperados) basados en ELO y Forma Reciente.
        """
        h_elo = features.get('home_elo', 1500.0)
        a_elo = features.get('away_elo', 1500.0)
        
        # Diferencial de ELO (escala Logística)
        # Un equipo con +200 de ELO debería marcar considerablemente más
        elo_factor_h = 10 ** ((h_elo - a_elo) / 800)
        elo_factor_a = 1/elo_factor_h
        
        # Goles promedio (forma)
        h_gf = features.get('home_avg_gf', 1.3)
        h_ga = features.get('home_avg_ga', 1.2)
        a_gf = features.get('away_avg_gf', 1.1)
        a_ga = features.get('away_avg_ga', 1.3)
        
        # Lambda Local: (Su ataque * Defensa rival) * Factor ELO + Ventaja Campo
        mu_home = (h_gf * a_ga * elo_factor_h) * 0.8 + self.home_advantage
        # Lambda Visitante
        mu_away = (a_gf * h_ga * elo_factor_a) * 0.8
        
        return max(0.1, mu_home), max(0.1, mu_away)

    def tau(self, x, y, mu_home, mu_away):
        if x == 0 and y == 0: return 1 - mu_home * mu_away * self.rho
        if x == 0 and y == 1: return 1 + mu_home * self.rho
        if x == 1 and y == 0: return 1 + mu_away * self.rho
        if x == 1 and y == 1: return 1 - self.rho
        return 1

    def predict_outcome_probs(self, features: Dict, max_goals: int = 8) -> Dict:
        """
        Genera la matriz de probabilidad y extrae estadísticas 1X2.
        """
        mu_home, mu_away = self.predict_goals(features)
        score_matrix = np.zeros((max_goals + 1, max_goals + 1))
        
        for i in range(max_goals + 1):
            for j in range(max_goals + 1):
                prob = poisson.pmf(i, mu_home) * poisson.pmf(j, mu_away)
                prob *= self.tau(i, j, mu_home, mu_away)
                score_matrix[i][j] = prob
        
        score_matrix /= score_matrix.sum()
        
        # 1X2 Probs
        home_win = float(np.sum(np.tril(score_matrix, -1)))
        draw = float(np.sum(np.diag(score_matrix)))
        away_win = float(np.sum(np.triu(score_matrix, 1)))
        
        # Marcador más probable
        best_i, best_j = np.unravel_index(score_matrix.argmax(), score_matrix.shape)
        
        # Confianza (Escala subjetiva de superioridad)
        max_p = max(home_win, draw, away_win)
        confidence = round((max_p - 0.33) / 0.67 * 100, 2)
        
        return {
            'home_win_prob': round(home_win, 4),
            'draw_prob': round(draw, 4),
            'away_win_prob': round(away_win, 4),
            'predicted_home_goals': round(float(mu_home), 2),
            'predicted_away_goals': round(float(mu_away), 2),
            'predicted_score_home': int(best_i),
            'predicted_score_away': int(best_j),
            'confidence_score': max(5.0, min(95.0, confidence))
        }

class MLPredictor:
    def __init__(self, model_path: str = None):
        self.model = None # En producción cargaríamos .joblib
    
    def predict(self, features: Dict) -> Dict[str, float]:
        """
        Simula una predicción ML basada en características complejas.
        En el futuro, esto cargará un modelo XGBoost real.
        """
        # Heurística pro-ML (simulada)
        h_elo = features.get('home_elo', 1500)
        a_elo = features.get('away_elo', 1500)
        h_form = features.get('home_avg_gf', 1.0)
        
        # Ajuste arbitrario para demo de ensemble
        bias = (h_elo - a_elo) / 2000
        
        return {
            "ml_home_prob": max(0.1, min(0.8, 0.38 + bias)),
            "ml_draw_prob": 0.28,
            "ml_away_prob": max(0.1, min(0.8, 0.34 - bias)),
            "ml_source": "simulated_ml_v1"
        }
