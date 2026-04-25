
import asyncio
from datetime import date, datetime, timedelta
from sqlalchemy import select
from app.database import async_session_maker
from app.models.match import Match
from app.models.competition import Competition
from sqlalchemy.orm import selectinload



from app.models.prediction import Prediction

async def run():
    async with async_session_maker() as db:
        today = date.today()
        start = datetime.combine(today, datetime.min.time())
        end = start + timedelta(days=1)
        
        # Get count of matches for today
        stmt = select(Match).where(Match.scheduled_at >= start, Match.scheduled_at < end)
        result = await db.execute(stmt)
        matches = result.scalars().all()
        
        print(f"\n--- MATCHES FOR {today} ---")
        print(f"Total found: {len(matches)}")
        
        match_ids = [m.id for m in matches]
        
        # Check predictions for these matches
        if match_ids:
            stmt_preds = select(Prediction).where(Prediction.match_id.in_(match_ids))
            res_preds = await db.execute(stmt_preds)
            preds = res_preds.scalars().all()
            print(f"Total predictions found for today: {len(preds)}")
            
            for p in preds[:10]:
                print(f"MatchID: {p.match_id}, Pick: {p.pick}, Probs: {p.home_win_prob}/{p.draw_prob}/{p.away_win_prob}, Score: {p.predicted_score_home}-{p.predicted_score_away}")
        
        comp_counts = {}
        for m in matches:
            comp_id = m.competition_id
            comp_stmt = select(Competition).where(Competition.id == comp_id)
            comp_res = await db.execute(comp_stmt)
            comp = comp_res.scalar()
            comp_name = comp.name if comp else f"ID_{comp_id}_NOT_FOUND"
            comp_counts[comp_name] = comp_counts.get(comp_name, 0) + 1
        
        print("\nDistribution by Competition:")
        for name, count in comp_counts.items():
            print(f"- {name}: {count}")

if __name__ == "__main__":
    asyncio.run(run())
