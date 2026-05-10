# backend/check_user_subs.py
import asyncio
from sqlalchemy import text
from app.database import engine

async def check():
    async with engine.connect() as conn:
        r = await conn.execute(text("SELECT column_name FROM information_schema.columns WHERE table_name = 'user_subscriptions'"))
        cols = [row[0] for row in r]
        print(f"Columns in user_subscriptions: {cols}")

if __name__ == "__main__":
    asyncio.run(check())
