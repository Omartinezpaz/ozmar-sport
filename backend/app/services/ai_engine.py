# backend/app/services/ai_engine.py
import httpx
import json
import logging
import asyncio
import psutil
import gc
from typing import Dict, List, Optional, Any
from app.config import settings

logger = logging.getLogger(__name__)

class AIEngine:
    """
    Motor de Inteligencia Artificial para comunicación con Ollama (Llama 3.2).
    Gestiona la generación de texto, análisis y contenido.
    """
    
    def __init__(self):
        self.host = settings.OLLAMA_HOST
        self.model = settings.AI_MODEL
        self.timeout = settings.OLLAMA_TIMEOUT
        self.max_tokens = settings.OLLAMA_MAX_TOKENS
        self._semaphore = asyncio.Semaphore(1)  # Máximo 1 generación simultánea
        self.MEM_THRESHOLD = 95.0 # % de RAM máximo
        self.CPU_THRESHOLD = 90.0 # % de CPU máximo

    async def generate(self, prompt: str, system_prompt: Optional[str] = None) -> str:
        """
        Genera una respuesta de texto basada en un prompt.
        Incluye protección de recursos y semáforo.
        """
        async with self._semaphore:
            # 1. Chequeo de Salud
            mem = psutil.virtual_memory().percent
            cpu = psutil.cpu_percent(interval=0.1)
            
            if mem > 65.0: # Umbral preventivo para GC
                gc.collect()
                mem = psutil.virtual_memory().percent

            if mem > self.MEM_THRESHOLD or cpu > self.CPU_THRESHOLD:
                logger.warning(f"⚠️ AIEngine: Recursos insuficientes (RAM {mem}%, CPU {cpu}%). Saltando generación.")
                return "Error: Recursos del sistema saturados. Por favor, intente más tarde."

            url = f"{self.host}/api/generate"
            
            payload = {
                "model": self.model,
                "prompt": prompt,
                "stream": False,
                "options": {
                    "num_predict": self.max_tokens,
                    "temperature": 0.7,
                    "top_p": 0.9,
                    "num_thread": 1, # Limitar hilos para estabilidad
                }
            }
            
            if system_prompt:
                payload["system"] = system_prompt

            try:
                async with httpx.AsyncClient(timeout=self.timeout) as client:
                    response = await client.post(url, json=payload)
                    response.raise_for_status()
                    data = response.json()
                    return data.get("response", "").strip()
            except Exception as e:
                error_msg = f"{type(e).__name__}: {str(e)}"
                logger.error(f"Error calling Ollama: {error_msg}")
                return f"Error en generación de IA: {error_msg}"

    async def chat(self, messages: List[Dict[str, str]]) -> str:
        """
        Genera una respuesta basada en un historial de chat.
        """
        url = f"{self.host}/api/chat"
        
        payload = {
            "model": self.model,
            "messages": messages,
            "stream": False,
            "options": {
                "num_predict": self.max_tokens,
            }
        }

        try:
            async with httpx.AsyncClient(timeout=self.timeout) as client:
                response = await client.post(url, json=payload)
                response.raise_for_status()
                data = response.json()
                return data.get("message", {}).get("content", "").strip()
        except Exception as e:
            logger.error(f"Error calling Ollama Chat: {e}")
            return f"Error en chat de IA: {str(e)}"

    async def analyze_match(self, match_context: Dict[str, Any]) -> Dict[str, Any]:
        """
        Analiza un partido específico y devuelve un JSON estructurado.
        """
        prompt = f"""
        Actúa como un analista de datos deportivos senior. 
        Analiza el siguiente partido: {match_context['home_team']} vs {match_context['away_team']}.
        Liga: {match_context['league']}.
        Probabilidades: Victoria Local {match_context['home_prob']}%, Empate {match_context['draw_prob']}%, Victoria Visitante {match_context['away_prob']}%.
        
        Devuelve un JSON con:
        - headline: Un titular impactante.
        - summary: Un resumen de 3 frases del análisis táctico.
        - key_factors: Lista de 3 factores determinantes (ej. forma, lesiones, xG).
        - risk_warning: Una advertencia de riesgo para el apostador.
        """
        
        response_text = await self.generate(prompt, system_prompt="Responde solo con JSON válido.")
        
        try:
            # Intentar limpiar si el LLM añade texto extra
            json_str = response_text
            if "```json" in json_str:
                json_str = json_str.split("```json")[1].split("```")[0]
            elif "```" in json_str:
                json_str = json_str.split("```")[1].split("```")[0]
            
            return json.loads(json_str)
        except Exception as e:
            logger.warning(f"Failed to parse LLM response as JSON: {e}")
            # Fallback
            return {
                "headline": f"Análisis: {match_context['home_team']} vs {match_context['away_team']}",
                "summary": "Análisis táctico basado en proyecciones xG y forma reciente.",
                "key_factors": ["Dominio de área", "Transiciones rápidas", "Historial H2H"],
                "risk_warning": "Se recomienda gestión cautelosa del bankroll."
            }

ai_engine = AIEngine()
