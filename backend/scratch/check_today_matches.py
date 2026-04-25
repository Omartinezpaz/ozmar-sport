
import asyncio
from datetime import datetime, date, timedelta
from sqlalchemy import select, func
from app.database import async_session_maker
from app.models.match import Match

async def check_matches():
    async with async_session_maker() as db:
        today_start = datetime.combine(date.today(), datetime.min.time())
        today_end = today_start + timedelta(days=1)
        
        stmt = select(func.count(Match.id)).where(Match.scheduled_at >= today_start, Match.scheduled_at < today_end)
        result = await db.execute(stmt)
        count = result.scalar()
        print(f"Matches for {date.today()}: {count}")
        
        # Check some matches
        stmt = select(Match).options(selectinload(Match.competition)).limit(10)
        result = await db.execute(stmt)
        matches = result.scalars().all()
        for m in matches:
            comp_name = m.competition.name if m.competition else "None"
            comp_id = m.competition_id
            print(f"Match ID: {m.id}, CompID: {comp_id}, CompName: {comp_name}, Scheduled: {m.scheduled_at}, Status: {m.status}")

if __name__ == "__main__":
    from sqlalchemy.orm import selectinload
    asyncio.run(check_matches())
