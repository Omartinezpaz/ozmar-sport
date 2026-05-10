import asyncio
from sqlalchemy import text
from app.database import engine

async def fix_db():
    print("Fixing database columns...")
    async with engine.begin() as conn:
        await conn.execute(text("ALTER TABLE predictions ADD COLUMN IF NOT EXISTS over_25_prob FLOAT DEFAULT 0.0"))
        await conn.execute(text("ALTER TABLE predictions ADD COLUMN IF NOT EXISTS btts_prob FLOAT DEFAULT 0.0"))
    print("Done.")

if __name__ == "__main__":
    asyncio.run(fix_db())
