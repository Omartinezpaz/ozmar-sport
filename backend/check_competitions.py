# backend/check_competitions.py
import asyncio
import sys
from sqlalchemy import select
from app.database import engine
from app.models.competition import Competition

async def check():
    async with engine.connect() as conn:
        r = await conn.execute(select(Competition.id, Competition.name, Competition.slug).where(Competition.id == 1))
        row = r.fetchone()
        print(f"Competition 1: {row}")
        
        r = await conn.execute(select(Competition.id, Competition.name, Competition.slug).where(Competition.name.ilike('%Premier League%')))
        rows = r.fetchall()
        print(f"Premier League candidates: {rows}")
        
        sys.stdout.flush()

if __name__ == "__main__":
    asyncio.run(check())
