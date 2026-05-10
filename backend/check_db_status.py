import asyncio
import os
import sys
# Añadir el path del proyecto para importar app
sys.path.append(os.getcwd())

from sqlalchemy import select, func, Date
from app.database import async_session_maker 
from app.models.match import Match
from app.models.world_cup import WorldCupUserBracket
from datetime import date

async def check_matches():
    try:
        async with async_session_maker() as session:
            # Count total matches
            total = await session.scalar(select(func.count(Match.id)))
            print(f"Total matches in DB: {total}")
            
            # Count matches for today
            today = date.today()
            stmt = select(func.count(Match.id)).where(func.cast(Match.scheduled_at, Date) == today)
            today_count = await session.scalar(stmt)
            print(f"Matches for today ({today}): {today_count}")
            
            # Latest match
            latest = await session.scalar(select(Match).order_by(Match.scheduled_at.desc()).limit(1))
            if latest:
                print(f"Latest match in DB: {latest.scheduled_at} ({latest.home_team_id} vs {latest.away_team_id})")
            else:
                print("No matches in DB")
                
            # Check World Cup Brackets
            bracket_count = await session.scalar(select(func.count(WorldCupUserBracket.id)))
            print(f"Total WC Brackets saved: {bracket_count}")
            
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    asyncio.run(check_matches())
