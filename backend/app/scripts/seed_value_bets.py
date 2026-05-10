# backend/app/scripts/seed_value_bets.py
import asyncio
import os
import sys
from datetime import datetime, timedelta, timezone

# Añadir el directorio raíz al path para poder importar la app
sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))

from app.database import async_session_maker
from app.models.match import Match
from app.models.prediction import Prediction
from app.models.competition import Competition
from app.models.team import Team
from sqlalchemy import select

async def seed_value_bets():
    async with async_session_maker() as db:
        try:
            # 1. Definir IDs conocidos
            PREMIER_LEAGUE_ID = 8828
            MAN_CITY_ID = 2634
            ARSENAL_ID = 2635
            
            # Verificar que existen
            res = await db.execute(select(Competition).where(Competition.id == PREMIER_LEAGUE_ID))
            if not res.scalar():
                print("[WARNING] Premier League ID 8828 not found, using first available.")
                res = await db.execute(select(Competition))
                comp = res.scalars().first()
                if comp:
                    PREMIER_LEAGUE_ID = comp.id
                else:
                    print("[ERROR] No competitions found. Abortando.")
                    return
            
            # 2. Crear partido estrella
            test_match = Match(
                external_id=f"star_match_{datetime.now().timestamp()}",
                competition_id=PREMIER_LEAGUE_ID,
                home_team_id=MAN_CITY_ID,
                away_team_id=ARSENAL_ID,
                scheduled_at=datetime.now(timezone.utc) + timedelta(minutes=30),
                status="scheduled",
                venue="Etihad Stadium"
            )
            db.add(test_match)
            await db.flush()

            # 3. Predicción Élite
            prediction = Prediction(
                match_id=test_match.id,
                home_win_prob=0.55,
                draw_prob=0.25,
                away_win_prob=0.20,
                predicted_score_home=2,
                predicted_score_away=1,
                confidence="ALTA",
                confidence_score=92.5,
                pick=f"Gana Manchester City",
                market_odds_home=2.45,
                is_value_bet=True,
                ev_value=0.3475,
                model_version="v2.0-elite",
                ai_reasoning="Análisis avanzado Dixon-Coles detecta valor en la cuota local frente al mercado asiático."
            )
            db.add(prediction)
            
            await db.commit()
            print(f"[SUCCESS] Partido ESTRELLA creado: Man City vs Arsenal (ID Match: {test_match.id})")

        except Exception as e:
            print(f"[ERROR] Error durante el seeding: {e}")
            await db.rollback()

if __name__ == "__main__":
    asyncio.run(seed_value_bets())
