
import asyncio
import sys
from datetime import datetime, timedelta, timezone
from sqlalchemy import select, text
from app.database import async_session_maker
from app.models.match import Match
from app.models.prediction import Prediction
from app.models.competition import Competition
from app.models.team import Team
from app.models.prediction_record import PredictionRecord

async def simulate_data():
    async with async_session_maker() as db:
        print("Generando datos para el Track Record...")
        
        # 1. Obtener una competición y equipos
        comp_res = await db.execute(select(Competition).limit(1))
        comp = comp_res.scalar()
        if not comp:
            # Crear una competición si no hay
            comp = Competition(name="La Liga", slug="la-liga", is_active=True, livescore_id=1, country_code="ES")
            db.add(comp)
            await db.flush()

        team_res = await db.execute(select(Team).limit(2))
        teams = team_res.scalars().all()
        if len(teams) < 2:
            # Crear equipos si no hay
            t1 = Team(name="Real Madrid", slug="real-madrid", country_code="ES")
            t2 = Team(name="FC Barcelona", slug="fc-barcelona", country_code="ES")
            db.add_all([t1, t2])
            await db.flush()
            teams = [t1, t2]
        
        # 2. Limpiar datos viejos
        await db.execute(text("DELETE FROM prediction_records"))
        
        # 3. Crear 15 registros de auditoría para los últimos 10 días
        scenarios = [
            ("home", "2-0", 1.85, 0.15, True),   # Win
            ("away", "1-0", 2.10, 0.05, False),  # Loss
            ("draw", "1-1", 3.40, 0.12, True),   # Win
            ("home", "3-1", 1.50, 0.20, True),   # Win
            ("home", "0-0", 1.90, 0.10, False),  # Loss
            ("away", "0-2", 2.50, 0.08, True),   # Win
            ("home", "1-0", 2.00, 0.15, True),   # Win
            ("draw", "2-2", 3.10, 0.05, True),   # Win
            ("home", "0-1", 1.70, 0.18, False),  # Loss
            ("away", "1-2", 2.30, 0.12, True),   # Win
            ("home", "2-1", 1.60, 0.15, True),   # Win
            ("home", "1-1", 1.80, 0.10, False),  # Loss
            ("draw", "0-0", 3.20, 0.08, True),   # Win
            ("away", "3-0", 2.80, 0.05, False),  # Loss
            ("home", "4-0", 1.45, 0.25, True),   # Win
        ]
        
        for i, (pick, result, odds, ev, is_win) in enumerate(scenarios):
            # Fecha escalonada
            settled_at = datetime.now(timezone.utc) - timedelta(days=10 - i, hours=i)
            
            # Crear el registro
            record = PredictionRecord(
                match_id=None, # Podemos dejarlo null si el modelo lo permite o usar un ID ficticio
                predicted_outcome=pick,
                actual_outcome=result,
                ev_at_prediction=ev,
                odds_taken=odds,
                is_win=is_win,
                profit_loss=(odds - 1) if is_win else -1.0,
                settled_at=settled_at
            )
            db.add(record)
            
        await db.commit()
        print("15 registros de auditoría creados.")

if __name__ == "__main__":
    asyncio.run(simulate_data())
