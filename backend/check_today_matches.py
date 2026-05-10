import asyncio
import os
import sys
from datetime import date

# Ajustar path
sys.path.append(os.getcwd())

from app.database import async_session_maker
from sqlalchemy import select, func
from app.models.match import Match

async def check_today():
    async with async_session_maker() as db:
        count = await db.scalar(
            select(func.count(Match.id))
            .where(func.date(Match.scheduled_at) == date.today())
        )
        print(f"Matches today ({date.today()}): {count}")
        
        from app.services.match_service import MatchService
        service = MatchService()
        matches = await service.get_today_matches(db)
        print(f"MatchService.get_today_matches returned: {len(matches)} matches")
        
        if len(matches) > 0:
            m = matches[0]
            print(f"Sample match: {m.home_team.name} vs {m.away_team.name} at {m.scheduled_at}")

if __name__ == "__main__":
    asyncio.run(check_today())
