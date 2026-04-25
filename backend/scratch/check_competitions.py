
import asyncio
from app.database import async_session_maker
from app.models.competition import Competition
from sqlalchemy import select

async def run():
    async with async_session_maker() as db:
        res = await db.execute(select(Competition))
        comps = res.scalars().all()
        for c in comps:
            print(f"ID: {c.id} | Name: {c.name} | ExternalID: {c.external_id}")

if __name__ == "__main__":
    asyncio.run(run())
