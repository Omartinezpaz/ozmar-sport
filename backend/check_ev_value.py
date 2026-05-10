# backend/check_ev_value.py
import asyncio
from sqlalchemy import text
from app.database import engine

async def check():
    async with engine.connect() as conn:
        r = await conn.execute(text("SELECT column_name, is_nullable, column_default FROM information_schema.columns WHERE table_name = 'predictions' AND column_name = 'ev_value'"))
        row = r.fetchone()
        print(f"ev_value info: {row}")

if __name__ == "__main__":
    asyncio.run(check())
