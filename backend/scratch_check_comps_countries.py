import asyncio
from sqlalchemy import select
from app.database import async_session_maker
from app.models.competition import Competition
from app.models.country import Country

async def check_comps():
    async with async_session_maker() as db:
        # Get first 10 competitions with their countries
        stmt = select(Competition).options(joinedload(Competition.country)).limit(10)
        # Wait, joinedload needs to be imported
        from sqlalchemy.orm import joinedload
        stmt = select(Competition).options(joinedload(Competition.country)).limit(10)
        
        result = await db.execute(stmt)
        comps = result.scalars().all()
        
        print(f"{'ID':<5} | {'League Name':<30} | {'Country':<20}")
        print("-" * 60)
        for c in comps:
            country_name = c.country.name if c.country else "Unknown"
            print(f"{c.id:<5} | {c.name:<30} | {country_name:<20}")

if __name__ == "__main__":
    asyncio.run(check_comps())
