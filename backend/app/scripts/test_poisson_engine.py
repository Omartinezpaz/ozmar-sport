# backend/app/scripts/test_poisson_engine.py
import asyncio
import os
import sys
from datetime import datetime, timedelta, timezone
from sqlalchemy import select, delete

# Añadir el directorio raíz al path para poder importar la app
sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))

from app.database import async_session_maker
from app.models.match import Match
from app.models.team import Team
from app.models.competition import Competition
from app.models.odds import MatchOdds
from app.models.prediction import Prediction
from app.ml.hybrid_engine import get_ensemble_prediction

async def test_engine():
    async with async_session_maker() as db:
        try:
            print("🚀 Iniciando prueba del Motor de Predicción (Dixon-Coles Real Data)...")
            
            # 1. Preparar Competencia
            stmt_comp = select(Competition).limit(1)
            comp = (await db.execute(stmt_comp)).scalar_one_or_none()
            if not comp:
                comp = Competition(name="Test League", country_id=1)
                db.add(comp)
                await db.flush()

            # 2. Crear Equipos de Prueba
            # Equipo Local: Goleador (Avg 2.5 goles en casa)
            # Equipo Visitante: Coladero (Avg 2.5 goles recibidos fuera)
            
            home_team = Team(name="Goleadores FC", elo_rating=1600.0)
            away_team = Team(name="Defensa Débil Utd", elo_rating=1400.0)
            db.add_all([home_team, away_team])
            await db.flush()
            print(f"✅ Equipos creados: {home_team.name} (ELO: 1600) vs {away_team.name} (ELO: 1400)")

            # 3. Insertar Historial (10 partidos para cada uno)
            print("📊 Insertando historial de partidos (10 por equipo)...")
            for i in range(10):
                # Historial Local (en casa)
                h_match = Match(
                    home_team_id=home_team.id,
                    away_team_id=away_team.id, # No importa el rival para esta prueba simplificada
                    competition_id=comp.id,
                    scheduled_at=datetime.now(timezone.utc) - timedelta(days=i+1),
                    status="finished",
                    score_home=3 if i % 2 == 0 else 2, # Promedio 2.5
                    score_away=1
                )
                # Historial Visitante (fuera)
                a_match = Match(
                    home_team_id=home_team.id,
                    away_team_id=away_team.id,
                    competition_id=comp.id,
                    scheduled_at=datetime.now(timezone.utc) - timedelta(days=i+1),
                    status="finished",
                    score_home=3,
                    score_away=0 if i % 2 == 0 else 1 # Promedio 0.5 anotados, 3 recibidos
                )
                db.add_all([h_match, a_match])
            
            await db.flush()

            # 4. Crear el Partido de Prueba (Mañana)
            test_match = Match(
                home_team_id=home_team.id,
                away_team_id=away_team.id,
                competition_id=comp.id,
                scheduled_at=datetime.now(timezone.utc) + timedelta(days=1),
                status="scheduled"
            )
            db.add(test_match)
            await db.flush()
            print(f"⚽ Partido de prueba creado (ID: {test_match.id})")

            # 5. Añadir Cuotas "Atractivas" (Value Bet)
            # El modelo debería predecir una victoria local aplastante.
            # Ponemos una cuota de 2.0 (50%) para la victoria local.
            odds = MatchOdds(
                match_id=test_match.id,
                home_odds=2.10, # Muy alta para un favorito claro
                draw_odds=3.50,
                away_odds=4.50,
                is_active=True,
                last_updated=datetime.now(timezone.utc)
            )
            db.add(odds)
            await db.flush()
            print(f"💰 Cuotas añadidas: Local @2.10")

            await db.commit()

            # 6. Ejecutar el Motor de Predicción
            print("\n🧠 Ejecutando Motor Ensemble (Poisson + XGBoost)...")
            prediction_res = await get_ensemble_prediction(db, test_match.id, user_tier="elite")
            
            print("\n" + "="*50)
            print(f"RESULTADO DE LA PREDICCIÓN")
            print("="*50)
            print(f"Partido: {home_team.name} vs {away_team.name}")
            print(f"Pick Recomendado: {prediction_res.outcome}")
            print(f"Confianza: {prediction_res.confidence*100:.2f}%")
            print(f"Marcador Probable: {prediction_res.predicted_score_home} - {prediction_res.predicted_score_away}")
            print(f"Probabilidades: {prediction_res.probs}")
            print(f"Value Bet detectada: {'SÍ' if prediction_res.value_bet else 'NO'}")
            if prediction_res.value_bet:
                print(f"Valor Esperado (EV): +{prediction_res.value_bet*100:.2f}%")
            print(f"Versión Modelo: {prediction_res.model_version}")
            print("="*50)

        except Exception as e:
            print(f"❌ Error durante la prueba: {e}")
            import traceback
            traceback.print_exc()
            await db.rollback()

if __name__ == "__main__":
    asyncio.run(test_engine())
