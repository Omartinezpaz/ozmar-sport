"""
Modelo estadístico basado en Dixon-Coles y sistema ELO.

Referencias:
- Dixon, M. & Coles, S. (1997). Modelling Association Football Scores and Inefficiencies in the
  Football Betting Market. Journal of the Royal Statistical Society, Series C, 46(2), 265–280.
"""
from __future__ import annotations

from dataclasses import dataclass, field
from typing import Dict, Tuple

import numpy as np
from scipy.stats import poisson


# ─── Tipos ────────────────────────────────────────────────────────────────────

Features = Dict[str, float]

@dataclass
class OutcomeProbabilities:
    home_win_prob:        float
    draw_prob:            float
    away_win_prob:        float
    over_25_prob:         float
    btts_prob:            float
    predicted_home_goals: float
    predicted_away_goals: float
    predicted_score_home: int
    predicted_score_away: int
    confidence_score:     float

    def to_dict(self) -> dict:
        return {
            'home_win_prob':        self.home_win_prob,
            'draw_prob':            self.draw_prob,
            'away_win_prob':        self.away_win_prob,
            'over_25_prob':         self.over_25_prob,
            'btts_prob':            self.btts_prob,
            'predicted_home_goals': self.predicted_home_goals,
            'predicted_away_goals': self.predicted_away_goals,
            'predicted_score_home': self.predicted_score_home,
            'predicted_score_away': self.predicted_score_away,
            'confidence_score':     self.confidence_score,
        }


@dataclass
class MLPrediction:
    ml_home_prob: float
    ml_draw_prob: float
    ml_away_prob: float
    ml_source:    str


# ─── Constantes ───────────────────────────────────────────────────────────────

# Valores por defecto para features ausentes
_DEFAULT_ELO     = 1500.0
_DEFAULT_AVG_GF  = 1.3
_DEFAULT_AVG_GA  = 1.2
_DEFAULT_AWAY_GF = 1.1
_DEFAULT_AWAY_GA = 1.3

_ELO_SCALE          = 800.0   # Escala logística: +200 ELO ≈ 10^(200/800) ≈ 1.78× más goles
_ATTACK_WEIGHT      = 0.8     # Ponderación del componente ataque×defensa
_LAMBDA_MIN         = 0.1     # Mínimo de goles esperados (evita cero)
_CONFIDENCE_MIN     = 5.0
_CONFIDENCE_MAX     = 95.0


# ─── Dixon-Coles ──────────────────────────────────────────────────────────────

class DixonColesModel:
    """
    Implementa el modelo de Dixon-Coles (1997) con ajuste ELO.

    Parámetros principales:
        home_advantage: Factor aditivo de ventaja de campo.
        rho:            Constante de des-correlación para marcadores bajos
                        (0-0, 1-0, 0-1, 1-1). Valor negativo reduce la probabilidad
                        de empates ajustados a la baja.
    """

    def __init__(
        self,
        home_advantage: float = 0.25,
        rho: float = -0.13,
    ) -> None:
        self.home_advantage = home_advantage
        self.rho = rho

    # ── API pública ───────────────────────────────────────────────────────────

    def predict_goals(self, features: Features) -> Tuple[float, float]:
        """
        Calcula lambdas (goles esperados) a partir de ELO y forma reciente.

        Returns:
            (mu_home, mu_away): goles esperados, mínimo _LAMBDA_MIN cada uno.
        """
        h_elo = features.get('home_elo', _DEFAULT_ELO)
        a_elo = features.get('away_elo', _DEFAULT_ELO)

        elo_factor_h = 10 ** ((h_elo - a_elo) / _ELO_SCALE)
        elo_factor_a = 1.0 / elo_factor_h

        h_gf = features.get('home_avg_gf', _DEFAULT_AVG_GF)
        h_ga = features.get('home_avg_ga', _DEFAULT_AVG_GA)
        a_gf = features.get('away_avg_gf', _DEFAULT_AVG_GF)
        a_ga = features.get('away_avg_ga', _DEFAULT_AVG_GA)

        mu_home = (h_gf * a_ga * elo_factor_h) * _ATTACK_WEIGHT + self.home_advantage
        mu_away = (a_gf * h_ga * elo_factor_a) * _ATTACK_WEIGHT

        return max(_LAMBDA_MIN, mu_home), max(_LAMBDA_MIN, mu_away)

    def predict_outcome_probs(
        self,
        features: Features,
        max_goals: int = 8,
    ) -> OutcomeProbabilities:
        """
        Genera la matriz de probabilidad Dixon-Coles y extrae estadísticas 1X2.

        Args:
            features:  Diccionario de características del partido.
            max_goals: Número máximo de goles a modelar por equipo.

        Returns:
            OutcomeProbabilities con todas las métricas derivadas.
        """
        mu_home, mu_away = self.predict_goals(features)
        score_matrix     = self._build_score_matrix(mu_home, mu_away, max_goals)

        home_win = float(np.sum(np.tril(score_matrix, -1)))
        draw     = float(np.sum(np.diag(score_matrix)))
        away_win = float(np.sum(np.triu(score_matrix, 1)))

        best_i, best_j = np.unravel_index(
            score_matrix.argmax(), score_matrix.shape
        )

        size = max_goals + 1
        ii, jj = np.ogrid[:size, :size]
        over_25 = float(score_matrix[ii + jj > 2].sum())
        btts = float(np.sum(score_matrix[1:, 1:]))

        max_p      = max(home_win, draw, away_win)
        confidence = np.clip(
            round((max_p - 0.33) / 0.67 * 100, 2),
            _CONFIDENCE_MIN,
            _CONFIDENCE_MAX,
        )

        return OutcomeProbabilities(
            home_win_prob        = round(home_win, 4),
            draw_prob            = round(draw,     4),
            away_win_prob        = round(away_win, 4),
            over_25_prob         = round(over_25,  4),
            btts_prob            = round(btts,     4),
            predicted_home_goals = round(float(mu_home), 2),
            predicted_away_goals = round(float(mu_away), 2),
            predicted_score_home = int(best_i),
            predicted_score_away = int(best_j),
            confidence_score     = float(confidence),
        )

    # ── Internos ──────────────────────────────────────────────────────────────

    def _tau(self, x: int, y: int, mu_home: float, mu_away: float) -> float:
        """Factor de corrección Dixon-Coles para marcadores bajos."""
        if x == 0 and y == 0: return 1.0 - mu_home * mu_away * self.rho
        if x == 0 and y == 1: return 1.0 + mu_home * self.rho
        if x == 1 and y == 0: return 1.0 + mu_away * self.rho
        if x == 1 and y == 1: return 1.0 - self.rho
        return 1.0

    def _build_score_matrix(
        self,
        mu_home:   float,
        mu_away:   float,
        max_goals: int,
    ) -> np.ndarray:
        """Construye y normaliza la matriz de probabilidad de marcadores."""
        size   = max_goals + 1
        i_vals = np.arange(size)
        j_vals = np.arange(size)

        # Probabilidades Poisson base (vectorizado)
        p_home = poisson.pmf(i_vals, mu_home)
        p_away = poisson.pmf(j_vals, mu_away)
        matrix = np.outer(p_home, p_away)

        # Corrección tau solo para marcadores bajos (i, j ≤ 1)
        for i in range(min(2, size)):
            for j in range(min(2, size)):
                matrix[i, j] *= self._tau(i, j, mu_home, mu_away)

        return matrix / matrix.sum()


# ─── ML Predictor (stub) ──────────────────────────────────────────────────────

class MLPredictor:
    """
    Stub de predicción ML. En producción cargará un modelo XGBoost (.joblib).

    TODO: reemplazar `predict` con inferencia real cuando el modelo esté entrenado.
    """

    _SOURCE = 'simulated_ml_v1'

    def __init__(self, model_path: str | None = None) -> None:
        self.model_path = model_path
        self.model      = None  # se cargará con joblib.load(model_path)

    def predict(self, features: Features) -> MLPrediction:
        """
        Heurística de demo que simula un ensemble.
        La lógica real dependerá de las features que exporte el pipeline de datos.
        """
        h_elo = features.get('home_elo', _DEFAULT_ELO)
        a_elo = features.get('away_elo', _DEFAULT_ELO)

        bias = (h_elo - a_elo) / 2000.0

        return MLPrediction(
            ml_home_prob = float(np.clip(0.38 + bias, 0.1, 0.8)),
            ml_draw_prob = 0.28,
            ml_away_prob = float(np.clip(0.34 - bias, 0.1, 0.8)),
            ml_source    = self._SOURCE,
        )


# ─── Singleton ────────────────────────────────────────────────────────────────

_dc_model: Optional[DixonColesModel] = None

def get_dixon_coles_model() -> DixonColesModel:
    global _dc_model
    if _dc_model is None:
        _dc_model = DixonColesModel()
    return _dc_model
