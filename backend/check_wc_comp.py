import asyncio
import os
import sys

from sqlalchemy import select
from app.database import async_session_maker
from app.models.competition import Competition

async def check_competition():
    async with async_session_maker() as session:
        stmt = select(Competition).where(Competition.name.ilike("%World Cup%"))
        result = await session.execute(stmt)
        comp = result.scalar_one_or_none()
        if comp:
            print(f"Found competition: {comp.name} (id={comp.id})")
        else:
            print("Competition not found")

if __name__ == "__main__":
    asyncio.run(check_competition())
