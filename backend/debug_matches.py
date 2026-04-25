
import asyncio
import os
import sys

# Add the backend directory to sys.path
sys.path.append(os.getcwd())

from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker
from app.config import settings
from app.services.match_service import MatchService
from datetime import datetime

async def test():
    print(f"Connecting to {settings.DATABASE_URL}...")
    engine = create_async_engine(settings.DATABASE_URL)
    async_session = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
    
    async with async_session() as db:
        try:
            print("Fetching today's matches...")
            service = MatchService()
            matches = await service.get_today_matches(db)
            print(f"Success! Found {len(matches)} matches.")
            if matches:
                # Try to access prediction
                m = matches[0]
                print(f"Match: {m.home_team.name} vs {m.away_team.name}")
                if m.prediction:
                    print(f"Prediction: {m.prediction.home_win_prob}")
                else:
                    print("No prediction for this match.")
        except Exception as e:
            print(f"Error caught: {type(e).__name__}: {e}")
            import traceback
            traceback.print_exc()

if __name__ == "__main__":
    asyncio.run(test())
