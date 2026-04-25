import asyncio
import random
from datetime import datetime, timedelta, timezone
from sqlalchemy import select

from app.database import async_session_maker, engine
from app.models.team import Team
from app.models.match import Match
from app.models.player import Player
from app.models.analytics import GoalEvent, PlayerPerformance
from app.models.competition import Competition

async def seed_data():
    print("Iniciando Data Seeding de Datos Históricos...")
    async with async_session_maker() as db:
        try:
            # 1. Crear o buscar Competición
            result = await db.execute(select(Competition).filter_by(slug="premier-league"))
            comp = result.scalar_one_or_none()
            if not comp:
                comp = Competition(name="Premier League", slug="premier-league", type="league")
                db.add(comp)
                await db.flush()
                
            # 2. Crear o buscar Equipos
            result = await db.execute(select(Team).filter_by(name="Manchester City"))
            city = result.scalar_one_or_none()
            if not city:
                city = Team(name="Manchester City", external_id="t_city_1", logo_url="https://api.ozmar-sports.com/logos/city.png")
                db.add(city)
                
            result = await db.execute(select(Team).filter_by(name="Arsenal FC"))
            arsenal = result.scalar_one_or_none()
            if not arsenal:
                arsenal = Team(name="Arsenal FC", external_id="t_arsenal_1", logo_url="https://api.ozmar-sports.com/logos/arsenal.png")
                db.add(arsenal)
                
            result = await db.execute(select(Team).filter_by(name="Real Madrid"))
            real_madrid = result.scalar_one_or_none()
            if not real_madrid:
                real_madrid = Team(name="Real Madrid", external_id="t_rm_1", logo_url="https://api.ozmar-sports.com/logos/rm.png")
                db.add(real_madrid)
                
            await db.flush()
            print(f"Equipos preparados: {city.name}, {arsenal.name}, {real_madrid.name}")
            
            # 3. Crear Jugador (Haaland para pruebas)
            result = await db.execute(select(Player).filter_by(name="Erling Haaland"))
            haaland = result.scalar_one_or_none()
            if not haaland:
                haaland = Player(
                    name="Erling Haaland",
                    position="Attacker",
                    external_id="p_haaland_1"
                )
                db.add(haaland)
                await db.flush()
                
                # Relación Jugador-Equipo
                from app.models.player import TeamSquad
                squad_entry = TeamSquad(
                    team_id=city.id,
                    player_id=haaland.id,
                    number=9
                )
                db.add(squad_entry)
                await db.flush()

            # 4. Generar 10 Partidos Históricos entre City y Arsenal
            matches = []
            now = datetime.now(timezone.utc)
            
            for i in range(10):
                match_date = now - timedelta(days=(i * 30) + random.randint(1, 10))
                home, away = (city, arsenal) if i % 2 == 0 else (arsenal, city)
                
                # City gana más seguido
                if home == city:
                    sh, sa = random.randint(1, 4), random.randint(0, 1)
                else:
                    sh, sa = random.randint(0, 2), random.randint(1, 3)
                    
                m = Match(
                    competition_id=comp.id,
                    home_team_id=home.id,
                    away_team_id=away.id,
                    scheduled_at=match_date,
                    status="finished",
                    score_home=sh,
                    score_away=sa,
                    home_xg=sh * 0.85 + 0.2,
                    away_xg=sa * 0.85 + 0.1,
                    external_id=f"m_hist_city_ars_{i}"
                )
                db.add(m)
                matches.append((m, home, away, sh, sa))
            
            await db.flush()
            print(f"10 partidos H2H insertados.")
            
            # 5. Generar GoalEvents y PlayerPerformances
            for m, home, away, sh, sa in matches:
                # Generar goles para home
                for g in range(sh):
                    # City suele conceder o anotar al final
                    minute = random.choices(
                        [10, 25, 40, 55, 70, 85], 
                        weights=[10, 15, 10, 20, 15, 30]
                    )[0] + random.randint(0, 5)
                    
                    db.add(GoalEvent(
                        match_id=m.id,
                        team_id=home.id,
                        player_id=haaland.id if home == city else None,
                        minute=minute,
                        goal_type="open_play"
                    ))
                
                # Generar goles para away
                for g in range(sa):
                    minute = random.randint(1, 90)
                    db.add(GoalEvent(
                        match_id=m.id,
                        team_id=away.id,
                        minute=minute,
                        goal_type="open_play"
                    ))
                    
                # Generar Player Performance de Haaland
                if home == city or away == city:
                    goals = sh if home == city else sa
                    haaland_goals = random.randint(0, goals) if goals > 0 else 0
                    db.add(PlayerPerformance(
                        player_id=haaland.id,
                        match_id=m.id,
                        minutes_played=random.randint(75, 90),
                        goals=haaland_goals,
                        assists=random.randint(0, 1),
                        xg=haaland_goals * 0.7 + random.uniform(0.1, 0.5),
                        passes_completed=random.randint(15, 30),
                        passes_attempted=random.randint(20, 35)
                    ))
            
            await db.commit()
            print("✅ Data Seeding completado exitosamente! Tienes datos para el H2H y Goal Timing.")
            
        except Exception as e:
            await db.rollback()
            print(f"❌ Error durante el seeding: {e}")
            raise
            
    # Opcional: Refrescar la vista materializada
    try:
        from sqlalchemy import text
        async with engine.begin() as conn:
            await conn.execute(text("REFRESH MATERIALIZED VIEW mv_team_h2h_detailed"))
        print("🔄 Vista materializada H2H refrescada.")
    except Exception as e:
        print(f"Nota: No se pudo refrescar la vista automáticamente: {e}")

if __name__ == "__main__":
    asyncio.run(seed_data())
