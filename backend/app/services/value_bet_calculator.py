"""Motor de cálculo de Apuestas de Valor (Value Bets)"""
import logging
from typing import List, Dict, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models.prediction import Prediction
from app.models.odds import MatchOdds
from app.models.match import Match
from app.models.competition import Competition

logger = logging.getLogger(__name__)

class ValueBetCalculator:
    @staticmethod
    def calculate_ev(model_prob: float, market_odds: float) -> float:
        """
        Calcula el Valor Esperado (Expected Value).
        EV = (Probabilidad * Cuota) - 1
        """
        if not model_prob or not market_odds or market_odds <= 1.0:
            return 0.0
        return (model_prob * market_odds) - 1

    @classmethod
    async def find_value_bets(cls, db: AsyncSession, min_ev: float = 0.05) -> List[Dict]:
        """
        Busca discrepancias entre las probabilidades del modelo y las cuotas de mercado.
        """
        # 1. Obtener predicciones y cuotas de partidos no empezados
        from sqlalchemy.orm import joinedload
        stmt = (
            select(Match, Prediction, MatchOdds)
            .options(
                joinedload(Match.home_team),
                joinedload(Match.away_team),
                joinedload(Match.competition).joinedload(Competition.country)
            )
            .join(Prediction, Prediction.match_id == Match.id)
            .join(MatchOdds, MatchOdds.match_id == Match.id)
            .where(Match.status == "scheduled")
            .where(MatchOdds.is_active == True)
        )
        
        result = await db.execute(stmt)
        rows = result.all()
        
        value_bets = []
        
        for match, pred, odds in rows:
            # Evaluar Victoria Local
            ev_home = cls.calculate_ev(pred.home_win_prob, odds.home_odds)
            if ev_home >= min_ev:
                value_bets.append(cls._format_bet(match, "Local", odds.home_odds, pred.home_win_prob, ev_home))
                
            # Evaluar Empate
            ev_draw = cls.calculate_ev(pred.draw_prob, odds.draw_odds)
            if ev_draw >= min_ev:
                value_bets.append(cls._format_bet(match, "Empate", odds.draw_odds, pred.draw_prob, ev_draw))
                
            # Evaluar Victoria Visitante
            ev_away = cls.calculate_ev(pred.away_win_prob, odds.away_odds)
            if ev_away >= min_ev:
                value_bets.append(cls._format_bet(match, "Visitante", odds.away_odds, pred.away_win_prob, ev_away))
                
        # Ordenar por mayor EV
        value_bets.sort(key=lambda x: x["ev"], reverse=True)
        return value_bets

    @staticmethod
    def _format_bet(match, pick, odds, prob, ev):
        return {
            "match_id": match.id,
            "teams": f"{match.home_team.name} vs {match.away_team.name}",
            "competition": match.competition.name if match.competition else "Unknown",
            "competition_id": match.competition.id if match.competition else None,
            "competition_type": match.competition.type if match.competition else "league",
            "country_name": match.competition.country.name if (match.competition and match.competition.country) else "International",
            "scheduled_at": match.scheduled_at,
            "pick": pick,
            "market_odds": odds,
            "model_prob": round(prob * 100, 2),
            "fair_odds": round(1 / prob, 2) if prob > 0 else 0,
            "ev": round(ev * 100, 2), # Porcentaje de valor
            "confidence": "High" if ev > 0.15 else "Medium"
        }
