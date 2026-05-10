"""
Integración con Ollama para análisis narrativo.
"""
from __future__ import annotations

import logging

from ollama import AsyncClient

from app.config import settings

logger = logging.getLogger(__name__)

# ─── Constantes ───────────────────────────────────────────────────────────────

_PROMPT_TEMPLATE = """\
Actúa como un analista táctico de fútbol profesional y experto en apuestas deportivas.
Analiza el siguiente partido de {league}: {home_team} vs {away_team}.

DATOS DE IA:
- Probabilidad victoria local:     {home_win:.1f}%
- Probabilidad empate:             {draw:.1f}%
- Probabilidad victoria visitante: {away_win:.1f}%
- Marcador previsto:               {score_home}-{score_away}
- Nivel de confianza:              {confidence}/100

ESTADÍSTICAS RECIENTES:
- {home_team}: {home_gf} goles anotados / {home_ga} recibidos (promedio)
- {away_team}: {away_gf} goles anotados / {away_ga} recibidos (promedio)

INSTRUCCIONES:
1. Escribe un análisis de 2 párrafos cortos (máximo 150 palabras en total).
2. Primer párrafo: tendencia estadística derivada del modelo Dixon-Coles.
3. Segundo párrafo: conclusión sobre el valor de la apuesta (EV+).
4. Tono profesional, informativo, español neutro (España/Latinoamérica).
5. Sin saludos ni introducciones — ve directo al análisis.\
"""

_OLLAMA_OPTIONS = {
    'temperature': 0.6,
    'num_predict': 300,
    'top_p':       0.9,
}


# ─── Clase ────────────────────────────────────────────────────────────────────

class LLMAnalyzer:
    """Genera análisis narrativos de partidos usando Ollama (async)."""

    def __init__(
        self,
        model: str | None = None,
        host:  str | None = None,
    ) -> None:
        self.model  = model or settings.AI_MODEL
        self.client = AsyncClient(host=host or settings.OLLAMA_HOST)

    async def generate_analysis(
        self,
        match_data: dict,
        prediction: dict,
    ) -> str:
        """
        Genera un análisis narrativo del partido en español.

        Args:
            match_data:  Features del partido (nombres, promedios de goles, etc.).
            prediction:  Resultado del pipeline híbrido (probabilidades, marcador).

        Returns:
            Texto del análisis. En caso de error retorna un fallback determinista.
        """
        home_team = match_data.get('home_team_name', 'Local')
        away_team = match_data.get('away_team_name', 'Visitante')

        prompt = _PROMPT_TEMPLATE.format(
            league     = match_data.get('league_name', 'Competición'),
            home_team  = home_team,
            away_team  = away_team,
            home_win   = prediction['home_win_prob'] * 100,
            draw       = prediction['draw_prob']     * 100,
            away_win   = prediction['away_win_prob'] * 100,
            score_home = prediction['predicted_score_home'],
            score_away = prediction['predicted_score_away'],
            confidence = prediction.get('confidence_score', 'N/D'),
            home_gf    = match_data.get('home_avg_gf', 'N/D'),
            home_ga    = match_data.get('home_avg_ga', 'N/D'),
            away_gf    = match_data.get('away_avg_gf', 'N/D'),
            away_ga    = match_data.get('away_avg_ga', 'N/D'),
        )

        try:
            response = await self.client.chat(
                model    = self.model,
                messages = [{'role': 'user', 'content': prompt}],
                options  = _OLLAMA_OPTIONS,
            )
            return response['message']['content'].strip()

        except Exception as exc:
            logger.warning("Ollama no disponible — usando fallback narrativo: %s", exc)
            return self._fallback_narrative(match_data, prediction, home_team, away_team)

    # ── Internos ──────────────────────────────────────────────────────────────

    @staticmethod
    def _fallback_narrative(
        match_data: dict,
        prediction: dict,
        home_team:  str,
        away_team:  str,
    ) -> str:
        """Narrativa determinista cuando Ollama no responde."""
        dominant = (
            home_team
            if prediction['home_win_prob'] > prediction['away_win_prob']
            else away_team
        )
        home_ga = match_data.get('home_avg_ga', 1.0)
        away_ga = match_data.get('away_avg_ga', 1.0)

        return (
            f"El modelo Dixon-Coles proyecta un escenario favorable para {dominant}, "
            f"basado en un diferencial xG superior y una solidez defensiva de "
            f"{home_ga} vs {away_ga} goles recibidos por partido. "
            "Se recomienda monitorear las alineaciones de última hora para confirmar la ventaja táctica."
        )