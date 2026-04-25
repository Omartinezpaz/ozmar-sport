import asyncio
import random
from datetime import datetime, timedelta, timezone
from sqlalchemy import select

from app.database import async_session_maker
from app.models.team import Team
from app.models.match import Match
from app.models.prediction import Prediction
from app.models.competition import Competition

async def seed_today_predictions():
    print("Iniciando Data Seeding de Partidos y Predicciones para HOY...")
    async with async_session_maker() as db:
        try:
            # 1. Obtener/Crear Competición y Equipos
            result = await db.execute(select(Competition).filter_by(slug="premier-league"))
            comp = result.scalar_one_or_none()
            if not comp:
                comp = Competition(name="Premier League", slug="premier-league", type="league")
                db.add(comp)
                await db.flush()

            teams_data = [
                ("Chelsea FC", "t_che_1"),
                ("Manchester United", "t_mun_1"),
                ("Liverpool FC", "t_liv_1"),
                ("Tottenham Hotspur", "t_tot_1")
            ]
            
            teams = {}
            for t_name, t_ext_id in teams_data:
                result = await db.execute(select(Team).filter_by(name=t_name))
                t = result.scalar_one_or_none()
                if not t:
                    t = Team(name=t_name, external_id=t_ext_id)
                    db.add(t)
                    await db.flush()
                teams[t_name] = t
            
            # City y Arsenal que ya existen del script anterior
            result = await db.execute(select(Team).filter_by(name="Manchester City"))
            city = result.scalar_one_or_none()
            result = await db.execute(select(Team).filter_by(name="Arsenal FC"))
            arsenal = result.scalar_one_or_none()

            # 2. Generar Partidos para HOY (22 de abril de 2026)
            # Como la hora UTC puede variar, usaremos la fecha actual del sistema (datetime.now) y le sumaremos un par de horas
            today = datetime.now(timezone.utc).replace(hour=19, minute=0, second=0, microsecond=0)
            
            matches_to_create = [
                (city, teams["Chelsea FC"], today),
                (arsenal, teams["Tottenham Hotspur"], today + timedelta(hours=1)),
                (teams["Liverpool FC"], teams["Manchester United"], today + timedelta(hours=2))
            ]

            print(f"Creando 3 partidos agendados para hoy ({today.strftime('%Y-%m-%d')})...")
            
            for i, (home, away, match_date) in enumerate(matches_to_create):
                external_id = f"m_today_fixture_{i}"
                result = await db.execute(select(Match).filter_by(external_id=external_id))
                m = result.scalar_one_or_none()
                
                if not m:
                    m = Match(
                        competition_id=comp.id,
                        home_team_id=home.id,
                        away_team_id=away.id,
                        scheduled_at=match_date,
                        status="scheduled",
                        external_id=external_id
                    )
                    db.add(m)
                    await db.flush()
                else:
                    m.scheduled_at = match_date
                    m.status = "scheduled"

                # 3. Generar Predicciones para cada partido
                result = await db.execute(select(Prediction).filter_by(match_id=m.id))
                p = result.scalar_one_or_none()
                
                if not p:
                    # Probabilidades lógicas
                    if home == city: # City Favorito
                        prob_h, prob_d, prob_a = 0.65, 0.20, 0.15
                    elif home == arsenal: # Arsenal Favorito
                        prob_h, prob_d, prob_a = 0.55, 0.25, 0.20
                    else: # Liverpool vs United parejo
                        prob_h, prob_d, prob_a = 0.40, 0.35, 0.25
                        
                    p = Prediction(
                        match_id=m.id,
                        home_win_prob=prob_h,
                        draw_prob=prob_d,
                        away_win_prob=prob_a,
                        predicted_score_home=random.randint(1, 3),
                        predicted_score_away=random.randint(0, 2),
                        confidence="alta" if prob_h > 0.6 or prob_a > 0.6 else "media",
                        confidence_score=random.uniform(70, 95),
                        pick="Local gana o empata" if prob_h > prob_a else "Visitante gana o empata",
                        odds_taken=random.uniform(1.5, 3.5),
                        ev_value=random.uniform(0.05, 0.25),
                        stake_unit=random.uniform(1.0, 3.0),
                        ai_reasoning=f"Análisis AI: {home.name} tiene una ventaja táctica significativa en casa. {away.name} sufre en transiciones defensivas. Se espera un partido abierto.",
                        model_version="v2.0-beta"
                    )
                    db.add(p)

            await db.commit()
            print("✅ Partidos y predicciones de HOY insertados exitosamente!")

        except Exception as e:
            await db.rollback()
            print(f"❌ Error durante el seeding de predicciones: {e}")
            raise

if __name__ == "__main__":
    asyncio.run(seed_today_predictions())
