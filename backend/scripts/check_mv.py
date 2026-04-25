
import asyncio
from sqlalchemy import text
from app.database import engine

async def check():
    async with engine.connect() as conn:
        try:
            res = await conn.execute(text("SELECT matviewname FROM pg_matviews WHERE matviewname = 'mv_team_h2h_detailed'"))
            row = res.fetchone()
            print(f"MV_EXISTS: {row is not None}")
        except Exception as e:
            print(f"ERROR: {e}")

if __name__ == "__main__":
    asyncio.run(check())
