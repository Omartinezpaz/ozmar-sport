
import asyncio
from sqlalchemy import select, func
from app.database import async_session_maker
from app.models.match import Match
from datetime import datetime, timezone

async def check_today():
    async with async_session_maker() as db:
        today_start = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)
        today_end = today_start.replace(hour=23, minute=59, second=59, microsecond=999999)
        
        stmt = select(func.count(Match.id)).where(
            Match.scheduled_at >= today_start,
            Match.scheduled_at <= today_end
        )
        res = await db.execute(stmt)
        today_count = res.scalar()
        print(f"Matches scheduled for today ({today_start.date()}): {today_count}")

        if today_count > 0:
            stmt_list = select(Match).where(
                Match.scheduled_at >= today_start,
                Match.scheduled_at <= today_end
            ).limit(5)
            res_list = await db.execute(stmt_list)
            matches = res_list.scalars().all()
            print("\nFirst 5 matches for today:")
            for m in matches:
                print(f"- {m.home_team_id} vs {m.away_team_id} at {m.scheduled_at} (Status: {m.status})")

if __name__ == "__main__":
    asyncio.run(check_today())
