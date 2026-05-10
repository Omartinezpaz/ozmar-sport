import asyncio
import sys
import os

# Add the backend directory to sys.path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from sqlalchemy import select, func
from app.database import async_session_maker
from app.models.match import Match
from app.models.prediction import Prediction
from app.models.prediction_record import PredictionRecord

async def check_predictions():
    async with async_session_maker() as session:
        # Total matches
        matches_count = await session.scalar(select(func.count(Match.id)))
        
        # Total predictions
        predictions_count = await session.scalar(select(func.count(Prediction.id)))
        
        # Total prediction records
        records_count = await session.scalar(select(func.count(PredictionRecord.id)))
        
        print(f"Total Matches: {matches_count}")
        print(f"Total Predictions: {predictions_count}")
        print(f"Total Prediction Records: {records_count}")
        
        # Check if any match today has a prediction
        from datetime import date
        today = date.today()
        
        # Matches today
        stmt = select(func.count(Match.id)).where(func.date(Match.scheduled_at) == today)
        today_matches_count = await session.scalar(stmt)
        print(f"Matches Today: {today_matches_count}")
        
        # Predictions for today's matches
        stmt = select(func.count(Prediction.id)).join(Match, Prediction.match_id == Match.id).where(func.date(Match.scheduled_at) == today)
        today_predictions_count = await session.scalar(stmt)
        print(f"Predictions for Today's Matches: {today_predictions_count}")

if __name__ == "__main__":
    asyncio.run(check_predictions())
