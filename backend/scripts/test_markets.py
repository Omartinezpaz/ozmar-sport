import asyncio
import random
from datetime import datetime, date, timedelta
from sqlalchemy import select, delete
from app.database import async_session_maker
from app.models.match import Match
from app.models.prediction import Prediction
from app.ai.models import DixonColesModel

async def test_market_generation():
    print("[OZMAR] Iniciando prueba de generación de mercados...")
    async with async_session_maker() as db:
        # 1. Obtener partidos de hoy
        today = date.today()
        stmt = select(Match).limit(10)
        result = await db.execute(stmt)
        matches = result.scalars().all()
        
        if not matches:
            print("[ERROR] No hay partidos en la base de datos para probar.")
            return

        model = DixonColesModel()
        
        for match in matches:
            # Limpiar predicción previa si existe
            await db.execute(delete(Prediction).where(Prediction.match_id == match.id))
            
            # Simular features para Dixon-Coles
            features = {
                'home_avg_gf': random.uniform(1.0, 2.5),
                'home_avg_ga': random.uniform(0.8, 1.8),
                'away_avg_gf': random.uniform(0.8, 2.0),
                'away_avg_ga': random.uniform(1.0, 2.2),
                'home_elo': random.uniform(1400, 1800),
                'away_elo': random.uniform(1400, 1800)
            }
            
            probs = model.predict_outcome_probs(features)
            
            # Crear predicción con los NUEVOS mercados
            new_pred = Prediction(
                match_id=match.id,
                home_win_prob=probs['home_win_prob'],
                draw_prob=probs['draw_prob'],
                away_win_prob=probs['away_win_prob'],
                over_25_prob=probs['over_25_prob'],
                btts_prob=probs['btts_prob'],
                predicted_score_home=probs['predicted_score_home'],
                predicted_score_away=probs['predicted_score_away'],
                confidence_score=probs['confidence_score'],
                pick=f"Gana {match.home_team_id if probs['home_win_prob'] > probs['away_win_prob'] else match.away_team_id}",
                is_value_bet=random.choice([True, False]),
                ev_value=round(random.uniform(2.5, 12.0), 2) if random.random() > 0.5 else 0.0,
                market_odds_home=round(1/probs['home_win_prob'] + random.uniform(-0.1, 0.3), 2),
                market_odds_draw=round(1/probs['draw_prob'] + random.uniform(-0.1, 0.3), 2),
                market_odds_away=round(1/probs['away_win_prob'] + random.uniform(-0.1, 0.3), 2)
            )
            
            db.add(new_pred)
            print(f"[OK] Generada predicción para Match ID {match.id}: 1={probs['home_win_prob']:.2f}, BTTS={probs['btts_prob']:.2f}, O2.5={probs['over_25_prob']:.2f}")

        await db.commit()
        print("[OZMAR] Prueba finalizada. Datos inyectados en la base de datos.")

if __name__ == "__main__":
    asyncio.run(test_market_generation())
