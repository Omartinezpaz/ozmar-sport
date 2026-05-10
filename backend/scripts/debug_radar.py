import asyncio
from datetime import datetime, date, timedelta
from app.database import async_session_maker
from app.services.match_service import MatchService

async def debug_radar():
    print("[OZMAR] Depurando Radar...")
    async with async_session_maker() as db:
        service = MatchService()
        matches = await service.get_today_matches(db)
        print(f"Partidos encontrados para hoy: {len(matches)}")
        
        if matches:
            for m in matches:
                print(f"ID: {m.id}, Teams: {m.home_team_id} vs {m.away_team_id}, Date: {m.scheduled_at}, Has Prediction: {m.prediction is not None}")
        else:
            # Ver todos los partidos
            from app.models.match import Match
            from sqlalchemy import select
            r = await db.execute(select(Match).limit(5))
            all_m = r.scalars().all()
            print(f"Total de partidos en DB (primeros 5):")
            for m in all_m:
                print(f"ID: {m.id}, Date: {m.scheduled_at}")

if __name__ == "__main__":
    asyncio.run(debug_radar())
