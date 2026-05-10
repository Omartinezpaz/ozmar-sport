import logging
from typing import Dict, List, Optional, Literal
from datetime import datetime

logger = logging.getLogger(__name__)

PROMPT_TEMPLATES = {
    "1x2": """
Analiza este partido como un experto: {home_team} vs {away_team} ({league}).
Pick: {pick} (Prob: {probability}%, EV: +{ev}%).
Forma Local: {home_form} | Forma Visita: {away_form}.
H2H: {h2h_summary}.
Explica por qué este pick es valioso en 3 frases cortas enfocadas en datos xG.
""",
    "value_bet": """
Explica el VALOR en este pick: {home_team} vs {away_team}.
Mercado: {market_type}. Cuota: {odds}.
Diferencia de probabilidad: +{edge}% vs mercado.
Factores subestimados: {undervalued_factors}.
Tono: Profesional y técnico.
""",
    "blog_post": """
Genera un artículo de blog profesional, analítico y SEO-optimizado sobre el siguiente tema: {topic}.

CONTEXTO ESTADÍSTICO Y DATOS REALES:
{context_data}

Audiencia: Apostadores profesionales, analistas deportivos y entusiastas del Big Data.
Palabras clave: {keywords}.
Tono: Analítico, autoritario, técnico pero accesible.

Estructura requerida del artículo (Usa Markdown):
1. # [Título Impactante y SEO]: Debe incluir los nombres de los equipos y la competición.
2. ## Introducción: Breve resumen del momento actual de ambos equipos y por qué este partido es relevante.
3. ## Análisis de Situación y Forma Reciente: 
   - Desglosa la posición en la tabla y el rendimiento de ambos equipos.
   - Analiza los datos de forma (últimos 5 partidos) de ambos equipos.
   - Menciona el historial de enfrentamientos directos (H2H) y goleadores destacados si están disponibles en el contexto.
4. ## El Factor IA de Ozmar Sport:
   - Desglosa las probabilidades (Local, Empate, Visitante).
   - Justifica la predicción técnica basándote en las métricas de xG (Goles Esperados) y confianza del modelo.
5. ## Conclusión y Pick Recomendado:
   - Resume el veredicto final.
   - Termina con un Call to Action potente invitando a los usuarios a registrarse en Ozmar Sport para acceder al análisis en tiempo real.

Importante: No inventes datos que no estén en el contexto. Si no hay H2H o goleadores, enfócate en la forma reciente y las probabilidades de la IA. No incluyas prefijos como "Título: " o "Sección: ".
"""
}

def build_context(match_data: Dict, pred_data: Dict, user_tier: str = "free") -> Dict:
    """Prepara el diccionario de variables para el prompt."""
    return {
        "home_team": match_data.get("home_team", "Local"),
        "away_team": match_data.get("away_team", "Visita"),
        "league": match_data.get("league_name", "Liga"),
        "pick": pred_data.get("pick", "N/A"),
        "probability": pred_data.get("probability", 0),
        "ev": pred_data.get("ev_value", 0),
        "odds": pred_data.get("odds_taken", 0),
        "home_form": match_data.get("home_form", "N/A"),
        "away_form": match_data.get("away_form", "N/A"),
        "h2h_summary": match_data.get("h2h", "Sin datos"),
        "undervalued_factors": "Análisis de xG superior al promedio histórico.",
        "edge": round(pred_data.get("ev_value", 0) * 0.8, 1), # Simplificado
        "market_type": pred_data.get("market", "1X2")
    }

from app.services.ai_engine import ai_engine

async def generate_explanation(template_type: str, context: Dict) -> str:
    """
    Genera la explicación usando el LLM Ollama a través de AIEngine.
    """
    template = PROMPT_TEMPLATES.get(template_type, PROMPT_TEMPLATES["1x2"])
    prompt = template.format(**context)
    
    system_prompt = "Eres un experto en análisis de datos de fútbol y apuestas deportivas. Escribe en español."
    
    return await ai_engine.generate(prompt, system_prompt=system_prompt)
