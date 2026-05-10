
import asyncio
import os
from sqlalchemy import select, func, desc
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import sessionmaker

# Import models
import sys
sys.path.append('d:/OZMAR-SPORT-DEPORTES/ozmar-sport/backend')

from app.database import engine
from app.models.match import Match

async def check_matches():
    async_session = sessionmaker(
        engine, class_=AsyncSession, expire_on_commit=False
    )
    
    async with async_session() as session:
        # Get the latest 5 matches
        stmt = select(Match).order_by(desc(Match.scheduled_at)).limit(5)
        res = await session.execute(stmt)
        latest_matches = res.scalars().all()
        
        print("Latest 5 matches in DB:")
        for m in latest_matches:
            print(f"ID: {m.id}, Scheduled At: {m.scheduled_at}, Status: {m.status}, Teams: {m.home_team_id} vs {m.away_team_id}")
            
        # Get the earliest 5 matches
        stmt = select(Match).order_by(Match.scheduled_at.asc()).limit(5)
        res = await session.execute(stmt)
        earliest_matches = res.scalars().all()
        
        print("\nEarliest 5 matches in DB:")
        for m in earliest_matches:
            print(f"ID: {m.id}, Scheduled At: {m.scheduled_at}, Status: {m.status}, Teams: {m.home_team_id} vs {m.away_team_id}")

if __name__ == "__main__":
    asyncio.run(check_matches())
