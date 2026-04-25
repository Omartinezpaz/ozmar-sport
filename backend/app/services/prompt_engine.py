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

async def generate_explanation(template_type: str, context: Dict) -> str:
    """
    Genera la explicación usando el LLM.
    En producción, esto llamaría a OpenAI/Anthropic/Ollama.
    """
    template = PROMPT_TEMPLATES.get(template_type, PROMPT_TEMPLATES["1x2"])
    # Simulación de respuesta de LLM para el demo
    summary = f"Recomendamos {context['pick']} porque el xG de {context['home_team']} (avg 1.8) supera ampliamente la capacidad defensiva de {context['away_team']}. "
    summary += f"Además, la racha reciente de {context['home_form']} indica una alta eficiencia en transiciones. "
    summary += f"Con un EV de +{context['ev']}%, este pick representa una de las mejores oportunidades de valor en {context['league']} hoy."
    
    return summary
