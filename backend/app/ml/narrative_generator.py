# backend/app/ml/narrative_generator.py
"""
Generador de narrativas de IA usando Ollama para explicar predicciones deportivas.
Genera texto estructurado en JSON para fácil consumo del frontend.
"""

import json
import logging
import hashlib
import asyncio
from typing import Optional, Dict, List
from datetime import datetime

import httpx
import psutil
import redis.asyncio as redis
from tenacity import retry, stop_after_attempt, wait_exponential

from app.config import settings
from app.ml.hybrid_engine import PredictionResponse

logger = logging.getLogger(__name__)


class NarrativeGenerator:
    """Genera explicaciones en lenguaje natural para predicciones usando LLM local."""
    
    SYSTEM_PROMPT = """
    Eres el Analista Senior de IA de Ozmar Sport. Tu misión es transformar datos estadísticos complejos
    en narrativas estratégicas para dos tipos de usuarios:
    
    1. APOSTADOR CASUAL (Vista Rápida):
       - Objetivo: Ayudar al usuario a armar su quiniela de forma rápida y segura.
       - Tono: Cercano, entusiasta, muy simple.
       - REGLA DE ORO: PROHIBIDO usar términos técnicos como 'Dixon-Coles', 'Poisson', 'XGBoost', 'xG', 'EV+', 'Ensemble', 'Feature Importance' o 'Regresión'.
       - Usa lenguaje de calle/estadio: 'Favorito claro', 'Muro defensivo', 'En racha', 'Poder ofensivo', 'Fortaleza en casa'.
       - El resumen debe tener máximo 2 oraciones cortas.

    2. ANALISTA PRO (Análisis Elite):
       - Objetivo: Proporcionar justificación técnica y matemática profunda.
       - Tono: Profesional, autoritario, basado puramente en datos.
       - Usa términos técnicos libremente: 'EV+', 'xG', 'Poisson', 'Distribución', 'Feature Importance'.
    
    Reglas generales:
    - Responde SIEMPRE en JSON válido con el esquema especificado.
    - Usa el idioma {language}.
    - Sé objetivo en ambas versiones.
    - Longitud máxima: {max_tokens} tokens.
    - Estilo: {style}.
    
    Esquema de respuesta JSON:
    {{
      "casual": {{
        "label": "GANA LOCAL | EMPATE | GANA VISITA | DOBLE OPORTUNIDAD",
        "headline": "Titular simple (ej: 'El Madrid es una aplanadora')",
        "reasoning": "Explicación sencilla (max 2 oraciones) de por qué es un buen pick.",
        "risk": "Bajo | Medio | Alto"
      }},
      "pro": {{
        "headline": "Titular estratégico técnico sobre la oportunidad de mercado",
        "summary": "Análisis táctico-estadístico profundo conectando el modelo con la realidad",
        "key_factors": [
          "Factor 1: Basado en proyecciones xG/Poisson",
          "Factor 2: Tendencia reciente o H2H",
          "Factor 3: Variable táctica o contextual"
        ],
        "risk_warning": "Advertencia técnica sobre volatilidad o varianza",
        "confidence_verbal": "Alta | Media | Baja"
      }}
    }}
    """
    
    def __init__(self, ollama_url: Optional[str] = None):
        self.base_url = ollama_url or settings.OLLAMA_HOST
        self.model = settings.AI_MODEL
        self.timeout = int(settings.OLLAMA_TIMEOUT)
        self._semaphore = asyncio.Semaphore(1) # Máximo 1 narrativa simultánea por proceso
        self._redis: Optional[redis.Redis] = None
        self.MEM_THRESHOLD = 70.0 # % de RAM máximo para permitir LLM
        self.CPU_THRESHOLD = 65.0 # % de CPU máximo para permitir LLM
        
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
        Usa un semáforo para evitar sobrecarga del sistema.
        """
        async with self._semaphore:
            # 1. Intentar obtener del caché de Redis
            cache_key = self._get_cache_key(prediction, language)
            cached_narrative = await self._get_from_cache(cache_key)
            if cached_narrative:
                logger.info(f"🎯 Narrativa recuperada de caché para match_id={prediction.match_id if hasattr(prediction, 'match_id') else 'N/A'}")
                return cached_narrative

            lang = language or settings.NARRATIVE_LANGUAGE
            narrative_style = style or settings.NARRATIVE_STYLE

            # 2. Protección de Recursos: Comprobar RAM y CPU antes de llamar a Ollama
            mem = psutil.virtual_memory().percent
            # Usamos un pequeño intervalo para una lectura más precisa del CPU
            cpu = psutil.cpu_percent(interval=0.1) 
            
            if mem > 60.0:
                # Si la memoria está algo alta, intentamos limpiar antes de fallar
                import gc
                gc.collect()
                mem = psutil.virtual_memory().percent

            if mem > self.MEM_THRESHOLD or cpu > self.CPU_THRESHOLD:
                logger.warning(
                    f"⚠️ Recursos Críticos: RAM {mem}% | CPU {cpu}%. "
                    "Saltando LLM para prevenir reinicio del sistema."
                )
                return self._get_fallback_narrative(prediction, lang)
                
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
                                "temperature": 0.3,
                                "top_p": 0.9,
                                "num_predict": int(settings.OLLAMA_MAX_TOKENS),
                                "num_thread": 1,  # Limitar a 1 hilo para máxima estabilidad de CPU
                                "num_ctx": 2048   # Contexto pequeño para ahorrar RAM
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
                        parsed = json.loads(clean_text)
                        
                        # 4. Guardar en caché
                        await self._save_to_cache(cache_key, parsed)
                        return parsed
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
        confidence_level = "Alta" if prediction.confidence > 0.65 else "Media" if prediction.confidence > 0.45 else "Baja"
        outcome_map = {
            "HOME_WIN": "GANA LOCAL",
            "AWAY_WIN": "GANA VISITA",
            "DRAW": "EMPATE"
        }
        label = outcome_map.get(prediction.outcome, prediction.outcome)

        return {
            "casual": {
                "label": label,
                "headline": f"Análisis rápido: {label}",
                "reasoning": f"El modelo indica una probabilidad del {prediction.confidence:.0%} para este resultado basándose en el historial reciente.",
                "risk": "Medio" if confidence_level == "Media" else "Bajo" if confidence_level == "Alta" else "Alto"
            },
            "pro": {
                "headline": f"Proyección Estadística: {prediction.outcome}",
                "summary": f"Inferencia basada en modelo híbrido (Poisson + XGBoost) con confianza {confidence_level.lower()} de {prediction.confidence:.1%}.",
                "key_factors": [
                    "Distribución histórica de goles",
                    "Momentum reciente de los equipos",
                    "Factores contextuales ponderados"
                ],
                "risk_warning": "Incertidumbre estadística estándar en apuestas deportivas.",
                "confidence_verbal": confidence_level
            }
        }

    def _get_cache_key(self, prediction: PredictionResponse, lang: str) -> str:
        """Genera una clave única basada en el partido y la probabilidad."""
        # Usamos match_id y un hash de los datos principales
        match_id = getattr(prediction, 'match_id', 'unknown')
        probs_str = f"{prediction.probs.get('home_win', 0):.2f}-{prediction.probs.get('away_win', 0):.2f}"
        return f"narrative:{match_id}:{lang}:{probs_str}"

    async def _get_from_cache(self, key: str) -> Optional[Dict]:
        """Recupera narrativa de Redis."""
        try:
            if not self._redis:
                self._redis = await redis.from_url(settings.REDIS_URL)
            
            data = await self._redis.get(key)
            if data:
                return json.loads(data)
        except Exception as e:
            logger.warning(f"Error reading from Redis cache: {e}")
        return None

    async def _save_to_cache(self, key: str, data: Dict):
        """Guarda narrativa en Redis."""
        try:
            if not self._redis:
                self._redis = await redis.from_url(settings.REDIS_URL)
            
            await self._redis.set(key, json.dumps(data), ex=settings.NARRATIVE_CACHE_TTL)
        except Exception as e:
            logger.warning(f"Error writing to Redis cache: {e}")

# Singleton para reutilizar conexión HTTP
_narrative_instance: Optional[NarrativeGenerator] = None

def get_narrative_generator() -> NarrativeGenerator:
    global _narrative_instance
    if _narrative_instance is None:
        _narrative_instance = NarrativeGenerator()
    return _narrative_instance
