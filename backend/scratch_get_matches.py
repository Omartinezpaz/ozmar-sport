
import asyncio
from app.database import async_session_maker
from app.models.match import Match
from sqlalchemy import select

async def get_matches():
    async with async_session_maker() as db:
        result = await db.execute(select(Match).limit(5))
        for m in result.scalars():
            print(f"ID: {m.id}")

if __name__ == "__main__":
    asyncio.run(get_matches())
