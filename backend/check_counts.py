
import asyncio
from sqlalchemy import select, func
from app.database import async_session_maker
from app.models.match import Match
from app.models.prediction_record import PredictionRecord
from app.models.admin import ApiSyncLog

async def check_counts():
    async with async_session_maker() as db:
        # Matches today
        from datetime import datetime, timezone
        
        match_res = await db.execute(select(func.count(Match.id)))
        total_matches = match_res.scalar()
        print(f"Total Matches: {total_matches}")

        record_res = await db.execute(select(func.count(PredictionRecord.id)))
        total_records = record_res.scalar()
        print(f"Total Prediction Records: {total_records}")

        sync_res = await db.execute(select(func.count(ApiSyncLog.id)))
        total_sync_logs = sync_res.scalar()
        print(f"Total Api Sync Logs: {total_sync_logs}")
        
        if total_sync_logs > 0:
            last_logs_res = await db.execute(select(ApiSyncLog).order_by(ApiSyncLog.created_at.desc()).limit(5))
            last_logs = last_logs_res.scalars().all()
            print("\nLast 5 Sync Logs:")
            for log in last_logs:
                print(f"- {log.task_name}: {log.status} ({log.rows_affected} rows) at {log.created_at}")

if __name__ == "__main__":
    asyncio.run(check_counts())
