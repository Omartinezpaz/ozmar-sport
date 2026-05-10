import asyncio
from sqlalchemy import select
from app.database import engine
from app.models.competition import Competition

async def check():
    async with engine.connect() as conn:
        r = await conn.execute(select(Competition.name, Competition.slug))
        print(r.fetchall())

if __name__ == "__main__":
    asyncio.run(check())
