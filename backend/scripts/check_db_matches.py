import asyncio
import os
from sqlalchemy import select, func
# pyrefly: ignore [missing-import]
from app.database import async_session_maker 
# pyrefly: ignore [missing-import]
from app.models.match import Match
from datetime import date

async def check_matches():
    async with async_session_maker() as session:
        # Count total matches
        total = await session.scalar(select(func.count(Match.id)))
        print(f"Total matches in DB: {total}")
        
        # Count matches for today
        today = date.today()
        stmt = select(func.count(Match.id)).where(func.date(Match.scheduled_at) == today)
        today_count = await session.scalar(stmt)
        print(f"Matches for today ({today}): {today_count}")
        
        # Latest match
        latest = await session.scalar(select(Match).order_by(Match.scheduled_at.desc()).limit(1))
        if latest:
            print(f"Latest match in DB: {latest.scheduled_at} ({latest.home_team_id} vs {latest.away_team_id})")
        else:
            print("No matches found in DB")

if __name__ == "__main__":
    asyncio.run(check_matches())
