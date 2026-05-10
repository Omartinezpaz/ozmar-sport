
import asyncio
import os
import sys
from sqlalchemy import select

# Add root to path
sys.path.append(os.getcwd())

from app.database import async_session_maker
from app.models import ApiSyncLog

async def check():
    try:
        async with async_session_maker() as db:
            stmt = select(ApiSyncLog).order_by(ApiSyncLog.created_at.desc()).limit(10)
            res = await db.execute(stmt)
            logs = res.scalars().all()
            if not logs:
                print("No sync logs found.")
                return
            for l in logs:
                print(f"{l.task_name}: {l.status} at {l.created_at} (Duration: {l.duration_sec}s)")
    except Exception as e:
        print(f"Error checking logs: {e}")

if __name__ == "__main__":
    asyncio.run(check())
