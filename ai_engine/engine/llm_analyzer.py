"""Analizador LLM vía Ollama (Mistral/LLaMA)"""
import json
import logging
import httpx
import psutil
from typing import Dict
from engine.config import ai_config

logger = logging.getLogger(__name__)

class LLMAnalyzer:
    def __init__(self):
        self.base_url = ai_config.OLLAMA_HOST
        self.model = ai_config.OLLAMA_MODEL
        self.timeout = 60.0
        self.MEM_THRESHOLD = 80.0
        self.CPU_THRESHOLD = 75.0

    async def analyze(self, match_context: Dict, predictions: Dict) -> str:
        """Genera análisis narrativo profesional basado en datos duros."""
        prompt = f"""
Eres un analista deportivo experto en fútbol. Genera un resumen conciso y profesional en español.
Contexto del partido: {json.dumps(match_context, indent=2)}
Predicciones IA: Home {predictions['final_home_prob']:.1%} | Draw {predictions['final_draw_prob']:.1%} | Away {predictions['final_away_prob']:.1%}
Marcador sugerido: {predictions['predicted_score']}

Estructura de respuesta (máx 3 párrafos):
1. Claves tácticas y forma reciente.
2. Justificación de la predicción basada en métricas.
3. Riesgo/Valor de apuesta sugerido.
"""
        # Protección de Recursos
        mem = psutil.virtual_memory().percent
        cpu = psutil.cpu_percent(interval=0.1)
        
        if mem > self.MEM_THRESHOLD or cpu > self.CPU_THRESHOLD:
            logger.warning(f"⚠️ Saltando LLM en AI Engine: RAM {mem}% | CPU {cpu}%")
            return "Análisis IA omitido por alta carga del sistema. Revisa estadísticas numéricas."

        try:
            async with httpx.AsyncClient(timeout=self.timeout) as client:
                response = await client.post(
                    f"{self.base_url}/api/generate",
                    json={"model": self.model, "prompt": prompt, "stream": False}
                )
                response.raise_for_status()
                return response.json().get("response", "Análisis no disponible.")
        except Exception as e:
            logger.error(f"❌ Error LLM Ollama: {e}")
            return "Análisis IA en proceso. Revisa las estadísticas numéricas."
