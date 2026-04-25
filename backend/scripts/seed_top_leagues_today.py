import asyncio
import random
from datetime import datetime, timedelta, timezone
from sqlalchemy import select

from app.database import async_session_maker
from app.models.team import Team
from app.models.match import Match
from app.models.prediction import Prediction
from app.models.competition import Competition

LEAGUES = {
    "premier-league": {
        "name": "Premier League",
        "matches": [
            ("Manchester City", "t_city", "Chelsea FC", "t_che"),
            ("Arsenal FC", "t_ars", "Tottenham Hotspur", "t_tot"),
            ("Liverpool FC", "t_liv", "Manchester United", "t_mun")
        ]
    },
    "la-liga": {
        "name": "La Liga",
        "matches": [
            ("Real Madrid", "t_rm", "FC Barcelona", "t_bar"),
            ("Atletico Madrid", "t_atm", "Sevilla FC", "t_sev")
        ]
    },
    "bundesliga": {
        "name": "Bundesliga",
        "matches": [
            ("Bayern Munich", "t_bay", "Borussia Dortmund", "t_bvb"),
            ("Bayer Leverkusen", "t_b04", "RB Leipzig", "t_rbl")
        ]
    },
    "serie-a": {
        "name": "Serie A",
        "matches": [
            ("Juventus", "t_juv", "Inter Milan", "t_int"),
            ("AC Milan", "t_mil", "AS Roma", "t_rom")
        ]
    }
}

async def seed_top_leagues():
    print("Iniciando Data Seeding masivo de Partidos y Predicciones para HOY (Top 4 Ligas)...")
    async with async_session_maker() as db:
        try:
            today = datetime.now(timezone.utc).replace(hour=14, minute=0, second=0, microsecond=0)
            match_offset_hours = 0
            
            for slug, data in LEAGUES.items():
                # 1. Competición
                result = await db.execute(select(Competition).filter_by(slug=slug))
                comp = result.scalar_one_or_none()
                if not comp:
                    comp = Competition(name=data["name"], slug=slug, type="league")
                    db.add(comp)
                    await db.flush()
                
                for home_name, home_ext, away_name, away_ext in data["matches"]:
                    # 2. Equipos
                    result = await db.execute(select(Team).filter_by(name=home_name))
                    home = result.scalar_one_or_none()
                    if not home:
                        home = Team(name=home_name, external_id=home_ext)
                        db.add(home)
                        
                    result = await db.execute(select(Team).filter_by(name=away_name))
                    away = result.scalar_one_or_none()
                    if not away:
                        away = Team(name=away_name, external_id=away_ext)
                        db.add(away)
                        
                    await db.flush()
                    
                    # 3. Partidos
                    match_date = today + timedelta(hours=match_offset_hours)
                    match_offset_hours += 1
                    
                    external_id = f"m_today_{slug}_{home_ext}_{away_ext}"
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
                        
                    # 4. Predicciones
                    result = await db.execute(select(Prediction).filter_by(match_id=m.id))
                    p = result.scalar_one_or_none()
                    
                    if not p:
                        # Sesgo local
                        prob_h = round(random.uniform(0.40, 0.70), 2)
                        prob_d = round(random.uniform(0.15, 0.30), 2)
                        prob_a = round(1.0 - prob_h - prob_d, 2)
                        
                        conf_score = round(random.uniform(70, 95), 1)
                        
                        p = Prediction(
                            match_id=m.id,
                            home_win_prob=prob_h,
                            draw_prob=prob_d,
                            away_win_prob=prob_a,
                            predicted_score_home=random.randint(1, 3) if prob_h > prob_a else random.randint(0, 1),
                            predicted_score_away=random.randint(0, 1) if prob_h > prob_a else random.randint(1, 3),
                            confidence="alta" if conf_score >= 85 else ("media" if conf_score >= 75 else "baja"),
                            confidence_score=conf_score,
                            pick="Victoria Local" if prob_h > prob_a else ("Victoria Visitante" if prob_a > prob_h else "Empate"),
                            odds_taken=round(random.uniform(1.5, 3.5), 2),
                            ev_value=round(random.uniform(0.05, 0.25), 2),
                            stake_unit=round(random.uniform(1.0, 3.0), 1),
                            ai_reasoning=f"Análisis AI ({data['name']}): El equipo local muestra superioridad estadística en los últimos encuentros. Posible partido cerrado en medio campo.",
                            model_version="v2.0-beta"
                        )
                        db.add(p)
                        
            await db.commit()
            print("✅ Partidos y predicciones masivas de las Top Ligas insertadas exitosamente!")

        except Exception as e:
            await db.rollback()
            print(f"❌ Error durante el seeding de predicciones: {e}")
            raise

if __name__ == "__main__":
    asyncio.run(seed_top_leagues())
