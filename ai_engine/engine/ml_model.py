"""Modelo ML: XGBoost con calibración y fallback descrita en SKILL IA"""
import os
import logging
import numpy as np
import joblib
from typing import Dict, List
from engine.config import ai_config

logger = logging.getLogger(__name__)

class MLPredictor:
    def __init__(self, model_path: str = None):
        self.model_path = model_path or os.path.join(ai_config.MODEL_DIR, "xgboost_quiniela_v1.joblib")
        self.model = None
        self._load_model()

    def _load_model(self):
        if os.path.exists(self.model_path):
            try:
                self.model = joblib.load(self.model_path)
                logger.info(f"✅ Modelo XGBoost cargado desde {self.model_path}")
            except Exception as e:
                logger.warning(f"⚠️ Error cargando modelo XGBoost, usando fallback: {e}")
        else:
            logger.info("📦 No se encontró modelo entrenado. Usando modo fallback (estadístico puro).")

    def predict(self, features: Dict) -> Dict[str, float]:
        """Predicción ML. Si no hay modelo entrenado, devuelve priores neutros."""
        if not self.model:
            return {"ml_home_prob": 0.35, "ml_draw_prob": 0.30, "ml_away_prob": 0.35, "ml_source": "fallback_prior"}

        # Vector de features
        X = np.array([[
            features["h_elo"], features["a_elo"], features["h_goals_for_avg"],
            features["a_goals_for_avg"], features["rest_days"], features["competition_importance"]
        ]])

        probs = self.model.predict_proba(X)[0]
        return {
            "ml_home_prob": float(probs[0]),
            "ml_draw_prob": float(probs[1]),
            "ml_away_prob": float(probs[2]),
            "ml_source": "xgboost_v1"
        }
