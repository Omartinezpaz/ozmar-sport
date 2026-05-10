# backend/check_data.py
import asyncio
from sqlalchemy import text
from app.database import engine

async def check():
    async with engine.connect() as conn:
        r = await conn.execute(text("SELECT * FROM subscription_plans"))
        rows = [dict(row._mapping) for row in r]
        print(f"subscription_plans data: {rows}")
        
        r = await conn.execute(text("SELECT * FROM subscriptions"))
        rows = [dict(row._mapping) for row in r]
        print(f"subscriptions data: {rows}")

if __name__ == "__main__":
    asyncio.run(check())
