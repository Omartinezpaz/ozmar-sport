"""Modelo Estadístico: Poisson Modificado + Ventaja Local"""
import numpy as np
from math import exp, factorial
from typing import Dict, Tuple

class StatisticalPredictor:
    def __init__(self, home_advantage: float = 1.15):
        self.home_adv = home_advantage

    def _poisson_prob(self, lambda_: float, k: int) -> float:
        return (exp(-lambda_) * (lambda_ ** k)) / factorial(k)

    def predict(self, features: Dict) -> Dict[str, float]:
        """Calcula probabilidades 1X2 y marcadores usando distribución de Poisson bivariante."""
        h_attack = features["h_goals_for_avg"] * (features["h_elo"] / 1500)
        h_defense = features["a_goals_against_avg"] * (1500 / features["a_elo"])
        a_attack = features["a_goals_for_avg"] * (features["a_elo"] / 1500)
        a_defense = features["h_goals_against_avg"] * (1500 / features["h_elo"])

        lambda_h = h_attack * h_defense * self.home_adv * features["competition_importance"]
        lambda_a = a_attack * a_defense * (1.0 / self.home_adv)

        # Matriz de probabilidades 0-0 a 5-5
        prob_matrix = np.zeros((6, 6))
        for i in range(6):
            for j in range(6):
                prob_matrix[i][j] = self._poisson_prob(lambda_h, i) * self._poisson_prob(lambda_a, j)

        home_win = np.sum(np.tril(prob_matrix, -1)) # i > j
        draw = np.sum(np.diag(prob_matrix))
        away_win = np.sum(np.triu(prob_matrix, 1)) # j > i

        # Ajuste para que sumen exactamente 1
        total = home_win + draw + away_win
        home_win /= total; draw /= total; away_win /= total

        return {
            "stat_home_prob": float(home_win),
            "stat_draw_prob": float(draw),
            "stat_away_prob": float(away_win),
            "lambda_home": lambda_h, "lambda_away": lambda_a,
            "predicted_score": f"{int(round(lambda_h))}-{int(round(lambda_a))}"
        }
