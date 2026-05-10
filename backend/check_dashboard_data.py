
import asyncio
import os
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import sessionmaker

# Import models
import sys
sys.path.append('d:/OZMAR-SPORT-DEPORTES/ozmar-sport/backend')

from app.database import engine
from app.models.match import Match
from app.models.prediction_record import PredictionRecord
from app.models.user import User

async def check_db():
    async_session = sessionmaker(
        engine, class_=AsyncSession, expire_on_commit=False
    )
    
    async with async_session() as session:
        # Count matches
        match_count = await session.execute(select(func.count()).select_from(Match))
        print(f"Total Matches: {match_count.scalar()}")
        
        # Count prediction records
        pred_count = await session.execute(select(func.count()).select_from(PredictionRecord))
        print(f"Total Prediction Records: {pred_count.scalar()}")
        
        # Count users
        user_count = await session.execute(select(func.count()).select_from(User))
        print(f"Total Users: {user_count.scalar()}")
        
        # Check today's matches
        from datetime import datetime, time, timezone
        now = datetime.now(timezone.utc)
        today = now.date()
        start_of_day = datetime.combine(today, time.min).replace(tzinfo=timezone.utc)
        end_of_day = datetime.combine(today, time.max).replace(tzinfo=timezone.utc)
        
        print(f"Current UTC time: {now}")
        print(f"Filtering between {start_of_day} and {end_of_day}")
        
        today_matches = await session.execute(
            select(func.count()).select_from(Match).where(
                Match.scheduled_at >= start_of_day,
                Match.scheduled_at <= end_of_day
            )
        )
        print(f"Matches Today: {today_matches.scalar()}")

if __name__ == "__main__":
    asyncio.run(check_db())
