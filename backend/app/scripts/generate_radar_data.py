# backend/app/scripts/generate_radar_data.py
import asyncio
import os
import sys
import random
from datetime import datetime, timezone
from sqlalchemy import select, update

sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))

from app.database import async_session_maker
from app.models.match import Match
from app.models.prediction import Prediction
from app.models.odds import MatchOdds
from app.services.value_bet_engine import ValueBetEngine

async def generate_mock_radar():
    async with async_session_maker() as db:
        try:
            print("📡 Generando Datos Realistas para el Radar Elite (Premier/LaLiga)...")
            
            # 1. Obtener partidos próximos con predicción
            stmt = (
                select(Match, Prediction)
                .join(Prediction, Prediction.match_id == Match.id)
                .where(Match.status == 'scheduled')
            )
            res = await db.execute(stmt)
            rows = res.all()
            
            print(f"🔎 Procesando {len(rows)} partidos...")
            
            count = 0
            for match, pred in rows:
                # Desactivar cuotas viejas
                await db.execute(update(MatchOdds).where(MatchOdds.match_id == match.id).values(is_active=False))
                
                # Generar cuotas basadas en probabilidad IA + Margen de la casa (Vigorish)
                # Probabilidad real = 1 / Odds
                # Odds = 1 / (Prob + Margen)
                
                # Añadir un "error" aleatorio para crear oportunidades de valor (Value Bets)
                # Algunas veces el mercado está "equivocado" (según la IA)
                
                def get_market_odds(prob):
                    # Margen típico de la casa: 5%
                    # Error del mercado: +- 15%
                    market_prob = prob * (1 + random.uniform(-0.15, 0.05))
                    return round(1 / max(0.01, market_prob), 2)

                odds_home = get_market_odds(pred.home_win_prob)
                odds_draw = get_market_odds(pred.draw_prob)
                odds_away = get_market_odds(pred.away_win_prob)
                
                new_odds = MatchOdds(
                    match_id=match.id,
                    provider="BetConnect_Sim",
                    home_odds=odds_home,
                    draw_odds=odds_draw,
                    away_odds=odds_away,
                    is_active=True,
                    last_updated=datetime.now(timezone.utc)
                )
                db.add(new_odds)
                count += 1
            
            await db.commit()
            print(f"✅ Se generaron cuotas para {count} partidos.")
            
            # 2. Ejecutar el Escáner de Valor
            print("🔍 Ejecutando Escáner de Valor...")
            found = await ValueBetEngine.run_scan(db)
            print(f"🚀 Radar completado. {found} oportunidades de valor detectadas.")

        except Exception as e:
            print(f"❌ Error: {e}")
            await db.rollback()

if __name__ == "__main__":
    asyncio.run(generate_mock_radar())
