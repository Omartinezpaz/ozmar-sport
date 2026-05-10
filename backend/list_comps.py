import asyncio
import os
import sys

from sqlalchemy import select
from app.database import async_session_maker
from app.models.competition import Competition

async def list_comps():
    async with async_session_maker() as session:
        stmt = select(Competition)
        result = await session.execute(stmt)
        comps = result.scalars().all()
        print(f"Total competitions: {len(comps)}")
        for comp in comps:
            print(f"- {comp.name} (id={comp.id}, type='{comp.type}')")

if __name__ == "__main__":
    asyncio.run(list_comps())
