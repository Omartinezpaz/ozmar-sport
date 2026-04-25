import asyncio
import logging
import json
from datetime import datetime, timedelta, timezone
from sqlalchemy import select
from sqlalchemy.orm import selectinload

from app.database import async_session_maker
from app.models.quiniela import Quiniela, QuinielaMatch, QuinielaEntry
from app.models.match import Match
from app.models.competition import Competition
from app.models.user import User

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

async def setup_test_data():
    async with async_session_maker() as db:
        # 1. Ensure users exist
        user_ids = []
        for uid in [1, 2]:
            stmt = select(User).where(User.username == f"testuser{uid}")
            res = await db.execute(stmt)
            u = res.scalar_one_or_none()
            if not u:
                u = User(
                    username=f"testuser{uid}", 
                    email=f"test{uid}@example.com", 
                    password_hash="mock_hash"
                )
                db.add(u)
                await db.flush()
            user_ids.append(u.id)

        # 2. Get a competition or create a mock one
        stmt = select(Competition).limit(1)
        res = await db.execute(stmt)
        comp = res.scalar_one_or_none()
        if not comp:
            logger.error("No competition found in DB. Please run sync first.")
            return None

        # 3. Create mock matches
        matches = []
        for i in range(3):
            # We use a unique external_id to avoid conflicts
            m = Match(
                external_id=f"test_match_{i}_{datetime.now().timestamp()}",
                competition_id=comp.id,
                home_team_id=1,
                away_team_id=2,
                scheduled_at=datetime.now(timezone.utc) - timedelta(hours=2),
                status="finished",
                score_home=2 if i == 0 else (1 if i == 1 else 1),
                score_away=1 if i == 0 else (1 if i == 1 else 2)
            )
            db.add(m)
            matches.append(m)
        
        await db.flush()
        
        # Log match results
        for idx, m in enumerate(matches):
            logger.info(f"Match {idx} (ID: {m.id}): {m.score_home}-{m.score_away} -> Result: {m.result}")

        # 4. Create Quiniela
        q = Quiniela(
            name="Test Quiniela Settlement",
            season_week=1,
            status="open",
            start_date=datetime.now(timezone.utc) - timedelta(hours=3),
            end_date=datetime.now(timezone.utc) + timedelta(hours=1),
            prize_pool=100.0,
            scoring_rules={"win": 3, "draw": 1, "exact": 5}
        )
        db.add(q)
        await db.flush()

        # Link matches
        for idx, m in enumerate(matches):
            qm = QuinielaMatch(quiniela_id=q.id, match_id=m.id, order_index=idx)
            db.add(qm)
        
        # 5. Create Entries for users
        # User 1: All correct (1, X, 2) -> 9 points
        entry1 = QuinielaEntry(
            user_id=user_ids[0],
            quiniela_id=q.id,
            picks_json={str(matches[0].id): "1", str(matches[1].id): "X", str(matches[2].id): "2"},
            points=0
        )
        # User 2: 2 correct (1, X, 1) -> 6 points
        # Match 2 is result "2", but user picks "1"
        entry2 = QuinielaEntry(
            user_id=user_ids[1],
            quiniela_id=q.id,
            picks_json={str(matches[0].id): "1", str(matches[1].id): "X", str(matches[2].id): "1"},
            points=0
        )
        db.add_all([entry1, entry2])
        
        await db.commit()
        logger.info(f"✅ Test data created. Quiniela ID: {q.id}")
        return q.id

async def run_settlement_logic(target_q_id):
    logger.info(f"🎯 Running settlement logic for Quiniela {target_q_id}...")
    async with async_session_maker() as db:
        stmt = select(Quiniela).options(
            selectinload(Quiniela.matches).selectinload(QuinielaMatch.match),
            selectinload(Quiniela.entries)
        ).where(Quiniela.id == target_q_id)
        
        res = await db.execute(stmt)
        q = res.scalar_one_or_none()
        
        if not q:
            logger.error("Quiniela not found")
            return

        logger.info(f"⚖️ Settling quiniela: {q.name}")
        scoring = q.scoring_rules or {"win": 3, "draw": 1, "exact": 5}
        
        for entry in q.entries:
            total_points = 0
            picks = entry.picks_json
            logger.info(f"Processing Entry ID {entry.id} for User {entry.user_id}")
            
            for q_match in q.matches:
                match = q_match.match
                user_pick = picks.get(str(match.id)) or picks.get(match.id)
                logger.info(f"  Match {match.id}: Result {match.result}, User Pick {user_pick}")
                
                if user_pick == match.result:
                    total_points += scoring.get("win", 3)
                    logger.info(f"    Correct! Adding {scoring.get('win', 3)} points.")
            
            entry.points = total_points
            logger.info(f"  Total points for entry: {total_points}")
        
        q.status = "settled"
        
        sorted_entries = sorted(q.entries, key=lambda x: x.points, reverse=True)
        for idx, entry in enumerate(sorted_entries):
            entry.rank = idx + 1

        await db.commit()
        logger.info(f"✅ Quiniela {target_q_id} settled.")

async def verify_results(quiniela_id):
    async with async_session_maker() as db:
        stmt = select(Quiniela).options(
            selectinload(Quiniela.entries)
        ).where(Quiniela.id == quiniela_id)
        res = await db.execute(stmt)
        q = res.scalar_one_or_none()
        
        logger.info(f"Checking results for Quiniela: {q.name} (Status: {q.status})")
        for entry in q.entries:
            logger.info(f"User {entry.user_id}: Points={entry.points}, Rank={entry.rank}")
            # Identify which user is which by their username if needed, but here we assume user_ids[0] is testuser1
            # For the sake of this test, let's just log and see.

async def main():
    q_id = await setup_test_data()
    if q_id:
        await run_settlement_logic(q_id)
        await verify_results(q_id)

if __name__ == "__main__":
    asyncio.run(main())
