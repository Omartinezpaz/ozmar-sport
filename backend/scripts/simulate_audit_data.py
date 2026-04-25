"""
Simula datos de auditoría para validar el cálculo de Brier Score y Calibration Error.
Uso: docker exec -e PYTHONPATH=/app ozmar_backend python /app/scripts/simulate_audit_data.py
"""
import asyncio
import random
from datetime import datetime, timedelta, timezone
from sqlalchemy import text, select
from app.database import async_session_maker
from app.models.match import Match
from app.models.prediction import Prediction
from app.models.competition import Competition
from app.models.team import Team
from app.models.user import User
from app.models.bankroll import UserBankrollSettings
from app.models.prediction_record import PredictionRecord
from app.models.value_bet import DetectedValueBet

async def simulate_data():
    async with async_session_maker() as db:
        print("🧪 Generando escenario de prueba para auditoría...")
        
        # 1. Obtener o crear una competición y equipos de prueba
        comp_res = await db.execute(select(Competition).limit(1))
        comp = comp_res.scalar()
        if not comp:
            print("❌ No hay competiciones en la DB. Abortando.")
            return

        team_res = await db.execute(select(Team).limit(2))
        teams = team_res.scalars().all()
        if len(teams) < 2:
            print("❌ No hay suficientes equipos. Abortando.")
            return
        
        # 2. Limpiar auditorías previas de test para este script
        await db.execute(text("DELETE FROM prediction_records WHERE profit_loss IN (85.0, 70.0, 55.0)")) # No ideal pero sirve para limpiar tests específicos si usáramos esos valores como flag
        
        # 3. Crear Escenarios
        # (Confidence, Predicted, HomeGoals, AwayGoals, ExpectedResult)
        scenarios = [
            (85.0, "home", 2, 0), # Acierto alta confianza
            (70.0, "away", 1, 0), # Error confianza media
            (55.0, "draw", 1, 1), # Acierto baja confianza
            (90.0, "home", 3, 1), # Acierto muy alta confianza
            (60.0, "home", 0, 2), # Error confianza media
        ]
        
        created_matches = 0
        for conf, predicted, hg, ag, in scenarios:
            # Crear Match finalizado
            match = Match(
                competition_id=comp.id,
                home_team_id=teams[0].id,
                away_team_id=teams[1].id,
                scheduled_at=datetime.now(timezone.utc) - timedelta(hours=5),
                status="FINISHED",
                score_home=hg,
                score_away=ag
            )
            db.add(match)
            await db.flush() # Para match.id
            
            # Crear Predicción
            pred = Prediction(
                match_id=match.id,
                pick=predicted,
                confidence_score=conf,
                home_win_prob=0.5, draw_prob=0.25, away_win_prob=0.25, # Dummy
                predicted_score_home=1, predicted_score_away=1 # Dummy
            )
            db.add(pred)
            created_matches += 1
            
        await db.commit()
        print(f"✅ {created_matches} escenarios de prueba creados.")
        print("🚀 Ejecuta ahora la tarea de auditoría manual.")

if __name__ == "__main__":
    asyncio.run(simulate_data())
