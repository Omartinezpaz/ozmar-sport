# backend/check_cols.py
import asyncio
from sqlalchemy import text
from app.database import engine

async def check():
    async with engine.connect() as conn:
        r = await conn.execute(text("SELECT column_name FROM information_schema.columns WHERE table_name = 'subscription_plans'"))
        cols = [row[0] for row in r]
        print(f"Columns in subscription_plans: {cols}")

if __name__ == "__main__":
    asyncio.run(check())
