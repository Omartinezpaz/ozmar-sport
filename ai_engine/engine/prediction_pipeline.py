"""Pipeline completo de predicción: Feature Eng -> Stats -> ML -> LLM"""
import asyncio
import logging
from datetime import datetime
from typing import Dict, Any
from pydantic import BaseModel, Field
from engine.config import ai_config
from engine.feature_engineering import FeatureEngineer
from engine.statistical_model import StatisticalPredictor
from engine.ml_model import MLPredictor
from engine.llm_analyzer import LLMAnalyzer

logger = logging.getLogger(__name__)

def warmup():
    """Inicialización preventiva para cargar modelos en memoria y verificar servicios."""
    logging.basicConfig(level=logging.INFO)
    logger.info("🔥 Iniciando Warmup del Motor de IA...")
    try:
        pipeline = PredictionPipeline()
        logger.info(f"✅ Motor de IA inicializado. Ollama Host: {ai_config.OLLAMA_HOST}")
        logger.info("✨ Warmup completado con éxito. El motor de IA permanecerá en espera.")
        
        # Bucle infinito para mantener el contenedor vivo (Sidecar/Worker mode)
        import time
        while True:
            time.sleep(3600)
            
    except Exception as e:
        logger.error(f"❌ Error durante el warmup: {e}")
        # En caso de error crítico, esperamos un poco antes de dejar que Docker lo reinicie
        import time
        time.sleep(60)

class PredictionResult(BaseModel):
    match_id: int
    final_home_prob: float = Field(ge=0, le=1)
    final_draw_prob: float = Field(ge=0, le=1)
    final_away_prob: float = Field(ge=0, le=1)
    predicted_score: str
    confidence_score: float = Field(ge=0, le=100)
    ai_reasoning: str = ""
    generated_at: datetime = Field(default_factory=datetime.utcnow)

class PredictionPipeline:
    def __init__(self):
        self.fe = FeatureEngineer()
        self.stats_model = StatisticalPredictor()
        self.ml_model = MLPredictor()
        self.llm = LLMAnalyzer()

    async def run(self, match_id: int) -> PredictionResult:
        """Ejecuta el pipeline completo y devuelve resultado tipado."""
        logger.info(f"🧠 Iniciando predicción para match_id={match_id}")
        
        # 1. Extracción de features
        features = await self.fe.extract_match_features(match_id)
        
        # 2. Predicción Estadística (Poisson)
        stat_probs = self.stats_model.predict(features)
        
        # 3. Predicción ML (XGBoost)
        ml_probs = self.ml_model.predict(features)
        
        # 4. Ensemble Ponderado (40% Stats, 60% ML)
        final_home = 0.4 * stat_probs["stat_home_prob"] + 0.6 * ml_probs.get("ml_home_prob", stat_probs["stat_home_prob"])
        final_draw = 0.4 * stat_probs["stat_draw_prob"] + 0.6 * ml_probs.get("ml_draw_prob", stat_probs["stat_draw_prob"])
        final_away = 1.0 - final_home - final_draw
        
        # Normalizar
        total = final_home + final_draw + final_away
        final_probs = {
            "final_home_prob": round(final_home / total, 4),
            "final_draw_prob": round(final_draw / total, 4),
            "final_away_prob": round(final_away / total, 4),
            "predicted_score": stat_probs.get("predicted_score", "1-1")
        }

        # 5. Confianza basada en dispersión de probabilidades
        max_prob = max([final_probs["final_home_prob"], final_probs["final_draw_prob"], final_probs["final_away_prob"]])
        confidence = round((max_prob - 0.33) / 0.67 * 100, 2)  # Escala 0-100
        
        # 6. Análisis LLM (Asíncrono)
        narrative = await self.llm.analyze(features, final_probs)
        
        result = PredictionResult(
            match_id=match_id,
            **final_probs,
            confidence_score=confidence,
            ai_reasoning=narrative
        )
        logger.info(f"✅ Predicción final para {match_id}: {result.predicted_score} (Conf: {result.confidence_score}%)")
        return result

# CLI de prueba rápida
if __name__ == "__main__":
    async def test():
        pipeline = PredictionPipeline()
        # Nota: Usar un ID real en entornos de prueba
        try:
            res = await pipeline.run(match_id=1)
            print(res.model_dump_json(indent=2))
        except Exception as e:
            print(f"Test match not found or DB error: {e}")

    asyncio.run(test())
