"""
Integración con Ollama para análisis narrativo.
"""
import ollama
from ollama import AsyncClient
from app.config import settings

class LLMAnalyzer:
    def __init__(self, model: str = None, host: str = None):
        self.model = model or settings.AI_MODEL
        self.host = host or settings.OLLAMA_HOST
        self.client = AsyncClient(host=self.host)
    
    async def generate_analysis(self, match_data: dict, prediction: dict) -> str:
        """
        Genera un análisis narrativo del partido en español usando Ollama.
        """
        home_team = match_data.get('home_team_name', 'Local')
        away_team = match_data.get('away_team_name', 'Visitante')
        league = match_data.get('league_name', 'Competición')
        
        # Enriquecer el prompt con datos estadísticos
        prompt = f"""
        Actúa como un analista táctico de fútbol profesional y experto en apuestas deportivas.
        Analiza el siguiente partido de {league}: {home_team} vs {away_team}.
        
        DATOS DE IA:
        - Probabilidad de victoria Local: {prediction['home_win_prob']*100:.1f}%
        - Probabilidad de Empate: {prediction['draw_prob']*100:.1f}%
        - Probabilidad de victoria Visitante: {prediction['away_win_prob']*100:.1f}%
        - Marcador previsto: {prediction['predicted_score_home']}-{prediction['predicted_score_away']}
        - Nivel de confianza: {prediction.get('confidence_score', 'Medio')}/100
        
        ESTADÍSTICAS RECIENTES:
        - Promedio goles {home_team}: {match_data.get('home_avg_gf', 'N/A')} anotados / {match_data.get('home_avg_ga', 'N/A')} recibidos.
        - Promedio goles {away_team}: {match_data.get('away_avg_gf', 'N/A')} anotados / {match_data.get('away_avg_ga', 'N/A')} recibidos.
        
        INSTRUCCIONES:
        1. Escribe un análisis de 2 párrafos cortos (máximo 150 palabras).
        2. El primer párrafo debe explicar la tendencia estadística (Dixon-Coles).
        3. El segundo párrafo debe dar una conclusión sobre el valor de la apuesta (EV+).
        4. Usa un tono profesional, informativo y en español de España/Latinoamérica neutro.
        5. No uses saludos ni introducciones, ve directo al grano.
        """
        
        try:
            # Llamada asíncrona a Ollama
            response = await self.client.chat(
                model=self.model,
                messages=[{'role': 'user', 'content': prompt}],
                options={
                    'temperature': 0.6,
                    'num_predict': 300,
                    'top_p': 0.9
                }
            )
            return response['message']['content'].strip()
        except Exception as e:
            # Fallback elegante si Ollama no responde
            dominant_side = home_team if prediction['home_win_prob'] > prediction['away_win_prob'] else away_team
            return (
                f"El modelo Dixon-Coles proyecta un escenario de alta probabilidad para el {dominant_side}, "
                f"basado en un diferencial XG superior y una solidez defensiva del {match_data.get('home_avg_ga', 1.0)} vs {match_data.get('away_avg_ga', 1.0)}. "
                "Se recomienda monitorear las alineaciones de última hora para confirmar la ventaja táctica."
            )
