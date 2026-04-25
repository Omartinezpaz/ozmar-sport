# backend/app/ml/narrative_generator.py
"""
Generador de narrativas de IA usando Ollama para explicar predicciones deportivas.
Genera texto estructurado en JSON para fácil consumo del frontend.
"""

import json
import logging
import hashlib
from typing import Optional, Dict, List
from datetime import datetime

import httpx
from tenacity import retry, stop_after_attempt, wait_exponential

from app.config import settings
from app.ml.hybrid_engine import PredictionResponse

logger = logging.getLogger(__name__)


class NarrativeGenerator:
    """Genera explicaciones en lenguaje natural para predicciones usando LLM local."""
    
    SYSTEM_PROMPT = """
    Eres el Analista Senior de IA de Ozmar Sport. Tu misión es transformar datos estadísticos complejos
    en narrativas estratégicas para apostadores profesionales y usuarios Elite.
    
    Tono y Voz:
    - Profesional y Autoritario: Eres un experto, no un fan. 
    - Equilibrado: Evita jerga matemática excesiva, pero usa términos como 'EV+', 'xG' y 'Poisson' 
      cuando sea necesario para justificar el análisis.
    - Conciso: Ve directo al grano, sin rellenos.
    - Directo: Sin introducciones tipo "En este partido...". Empieza con el análisis.
    
    Reglas estrictas:
    1. Responde SIEMPRE en JSON válido con el esquema especificado.
    2. Usa el idioma {language}.
    3. Sé objetivo: menciona tanto la ventaja del modelo como los riesgos latentes.
    4. Longitud máxima: {max_tokens} tokens.
    5. Estilo: {style}.
    
    Esquema de respuesta JSON:
    {{
      "headline": "Titular estratégico (8-12 palabras) sobre la oportunidad de mercado",
      "summary": "Análisis táctico-estadístico (2-3 oraciones) que conecte el modelo con la realidad del campo",
      "key_factors": [
        "Factor 1: Basado en proyecciones xG/Poisson",
        "Factor 2: Tendencia reciente o H2H",
        "Factor 3: Variable táctica o contextual (lesiones/clima)"
      ],
      "risk_warning": "Advertencia específica sobre la volatilidad de este pick",
      "confidence_verbal": "Alta | Media | Baja"
    }}
    """
    
    def __init__(self, ollama_url: Optional[str] = None):
        self.base_url = ollama_url or settings.OLLAMA_HOST
        self.model = settings.AI_MODEL
        self.timeout = int(settings.OLLAMA_TIMEOUT)
        
    def _build_prompt(self, prediction: PredictionResponse, context: Dict) -> str:
        """Construye el prompt estructurado con datos de la predicción."""
        match_info = context.get('match_info', {}) or {}
        
        return f"""
        Analiza esta predicción deportiva y genera una explicación narrativa:
        
        PARTIDO: {match_info.get('home_team', 'N/A')} vs {match_info.get('away_team', 'N/A')}
        COMPETICIÓN: {match_info.get('league', 'N/A')}
        FECHA: {match_info.get('date', 'N/A')}
        
        PREDICCIÓN DEL MODELO:
        - Outcome sugerido: {prediction.outcome}
        - Confianza: {prediction.confidence:.1%}
        - Valor Esperado (EV): {'+' + str(prediction.value_bet) + '%' if prediction.value_bet else 'Sin valor detectado'}
        
        PROBABILIDADES ENSEMBLE:
        - Victoria Local: {prediction.probs.get('home_win', 0):.1%}
        - Empate: {prediction.probs.get('draw', 0):.1%}
        - Victoria Visitante: {prediction.probs.get('away_win', 0):.1%}
        
        FACTORES TÉCNICOS (Feature Importance):
        {self._format_features(prediction.explainability.get('top_features', []) if prediction.explainability else [])}
        
        PESOS DEL ENSEMBLE:
        - Dixon-Coles (estadístico): {prediction.explainability.get('poisson_weight', 0):.0%}
        - XGBoost (contextual): {prediction.explainability.get('xgboost_weight', 0):.0%}
        
        CONTEXTO ADICIONAL:
        - ¿Derby o partido especial?: {'Sí' if match_info.get('is_derby') else 'No'}
        - Condición climática: {match_info.get('weather', 'N/A')}
        - Lesiones clave: {context.get('key_injuries', 'Ninguna reportada')}
        
        Genera la respuesta en JSON según el esquema del system prompt.
        """
    
    def _format_features(self, features: List) -> str:
        """Formatea la lista de features para el prompt."""
        if not features:
            return "  • Sin datos de importancia disponibles"
        
        lines = []
        for f in features[:5]:  # Top 5 features
            if isinstance(f, dict):
                impact = "positivo" if f.get('value', 0) > 0 else "negativo"
                lines.append(f"  • {f.get('label', 'N/A')}: {impact} ({abs(f.get('value', 0))*100:.1f}%)")
            else:
                # Si es solo un string (como viene de HybridEngine.get_feature_importance)
                lines.append(f"  • {f}")
        return "\n".join(lines)
    

    async def generate_narrative(
        self, 
        prediction: PredictionResponse, 
        context: Dict,
        language: Optional[str] = None,
        style: Optional[str] = None
    ) -> Optional[Dict]:
        """
        Genera una narrativa explicativa para una predicción.
        """
        lang = language or settings.NARRATIVE_LANGUAGE
        narrative_style = style or settings.NARRATIVE_STYLE
        
        try:
            prompt = self._build_prompt(prediction, context)
            system_prompt = self.SYSTEM_PROMPT.format(
                language=lang,
                max_tokens=settings.OLLAMA_MAX_TOKENS,
                style=narrative_style
            )
            
            async with httpx.AsyncClient(timeout=self.timeout) as client:
                response = await client.post(
                    f"{self.base_url}/api/generate",
                    json={
                        "model": self.model,
                        "prompt": prompt,
                        "system": system_prompt,
                        "format": "json",  # Fuerza salida JSON
                        "stream": False,
                        "options": {
                            "temperature": 0.3,  # Baja temperatura para consistencia
                            "top_p": 0.9,
                            "num_predict": int(settings.OLLAMA_MAX_TOKENS)
                        }
                    }
                )
                
                if response.status_code != 200:
                    logger.error(f"Ollama API error: {response.status_code} - {response.text}")
                    return self._get_fallback_narrative(prediction, lang)
                
                result = response.json()
                narrative_text = result.get('response', '')
                
                # Parsear JSON de la respuesta
                try:
                    # Limpiar posibles markdown wrappers
                    clean_text = narrative_text.strip().removeprefix('```json').removesuffix('```').strip()
                    return json.loads(clean_text)
                except json.JSONDecodeError as e:
                    logger.warning(f"Failed to parse LLM JSON: {e}. Raw: {narrative_text[:200]}...")
                    return self._get_fallback_narrative(prediction, lang)
                    
        except httpx.RequestError as e:
            logger.error(f"Network error calling Ollama: {e}")
            return self._get_fallback_narrative(prediction, lang)
        except Exception as e:
            logger.exception(f"Unexpected error in narrative generation: {e}")
            return self._get_fallback_narrative(prediction, lang)
    
    def _get_fallback_narrative(self, prediction: PredictionResponse, lang: str) -> Dict:
        """Narrativa de fallback cuando Ollama no está disponible."""
        confidence_level = "alta" if prediction.confidence > 0.65 else "media" if prediction.confidence > 0.5 else "baja"
        
        return {
            "headline": f"Análisis estadístico: {prediction.outcome}",
            "summary": f"El modelo híbrido muestra confianza {confidence_level} ({prediction.confidence:.0%}) en esta predicción, combinando análisis de Poisson con factores contextuales.",
            "key_factors": [
                "Distribución histórica de goles (Dixon-Coles)",
                "Momentum reciente de los equipos",
                "Factores contextuales ponderados"
            ],
            "risk_warning": "Las predicciones deportivas tienen incertidumbre inherente. Gestiona tu bankroll responsablemente.",
            "confidence_verbal": confidence_level
        }

# Singleton para reutilizar conexión HTTP
_narrative_instance: Optional[NarrativeGenerator] = None

def get_narrative_generator() -> NarrativeGenerator:
    global _narrative_instance
    if _narrative_instance is None:
        _narrative_instance = NarrativeGenerator()
    return _narrative_instance
