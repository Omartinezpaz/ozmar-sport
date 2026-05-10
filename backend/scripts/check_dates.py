import asyncio
from sqlalchemy import select
from app.database import engine
from app.models.match import Match

async def check():
    async with engine.connect() as conn:
        r = await conn.execute(select(Match.id, Match.scheduled_at).limit(5))
        print(r.fetchall())

if __name__ == "__main__":
    asyncio.run(check())
