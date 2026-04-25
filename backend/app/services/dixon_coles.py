"""Servicio de ajuste de probabilidades Dixon-Coles"""
import math
import numpy as np
from scipy.stats import poisson
from typing import Dict, Tuple

class DixonColesModel:
    @staticmethod
    def tau(x, y, lambda_x, lambda_y, rho):
        """
        Función de corrección Dixon-Coles para goles bajos (0-0, 1-0, 0-1, 1-1).
        Ajusta la dependencia entre los resultados de ambos equipos.
        """
        if x == 0 and y == 0:
            return 1 - (lambda_x * lambda_y * rho)
        elif x == 0 and y == 1:
            return 1 + (lambda_x * rho)
        elif x == 1 and y == 0:
            return 1 + (lambda_y * rho)
        elif x == 1 and y == 1:
            return 1 - rho
        else:
            return 1

    @classmethod
    def get_probabilities(
        cls, 
        lambda_home: float, 
        lambda_away: float, 
        rho: float = -0.13, 
        max_goals: int = 8
    ) -> Dict:
        """
        Calcula la matriz de probabilidades de resultados (Score Matrix) ajustada por Dixon-Coles.
        """
        prob_matrix = np.zeros((max_goals + 1, max_goals + 1))
        
        for i in range(max_goals + 1):
            for j in range(max_goals + 1):
                # Probabilidades de Poisson independientes
                p_i = poisson.pmf(i, lambda_home)
                p_j = poisson.pmf(j, lambda_away)
                
                # Ajuste Dixon-Coles
                adjustment = cls.tau(i, j, lambda_home, lambda_away, rho)
                prob_matrix[i, j] = p_i * p_j * adjustment

        # Normalizar para asegurar que sumen 1
        prob_matrix /= prob_matrix.sum()

        # Calcular Victoria Local, Empate, Victoria Visitante
        home_win_prob = np.sum(np.tril(prob_matrix, -1).T)
        draw_prob = np.sum(np.diag(prob_matrix))
        away_win_prob = np.sum(np.triu(prob_matrix, 1).T)

        # Most Likely Score
        idx = np.unravel_index(np.argmax(prob_matrix), prob_matrix.shape)

        return {
            "home_win_prob": round(home_win_prob * 100, 2),
            "draw_prob": round(draw_prob * 100, 2),
            "away_win_prob": round(away_win_prob * 100, 2),
            "most_likely_score": f"{idx[0]}-{idx[1]}",
            "score_matrix": prob_matrix.tolist()
        }

    @staticmethod
    def calculate_lambdas(home_attack, away_defense, away_attack, home_defense, home_advantage=0.3):
        """
        Calcula los parámetros lambda (goles esperados) para cada equipo.
        """
        # home_attack: Poder ofensivo local
        # away_defense: Poder defensivo visitante
        # home_advantage: Factor campo (típico 0.2 - 0.4)
        
        lambda_h = home_attack * away_defense * (1 + home_advantage)
        lambda_a = away_attack * home_defense
        
        return lambda_h, lambda_a
