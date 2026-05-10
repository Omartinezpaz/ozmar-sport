
import asyncio
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database import async_session_maker
from app.models.world_cup import WorldCupPool, WorldCupPoolMember
from app.models.user import User

async def test_get_my_pools():
    async with async_session_maker() as db:
        # Get a user first
        stmt_user = select(User).limit(1)
        result_user = await db.execute(stmt_user)
        user = result_user.scalar_one_or_none()
        
        if not user:
            print("No users found")
            return

        print(f"Testing for user: {user.username} (ID: {user.id})")
        
        try:
            stmt = (
                select(WorldCupPool)
                .join(WorldCupPoolMember, WorldCupPoolMember.pool_id == WorldCupPool.id)
                .where(WorldCupPoolMember.user_id == user.id)
            )
            result = await db.execute(stmt)
            pools = result.scalars().all()
            print(f"Found {len(pools)} pools")
            for p in pools:
                print(f"Pool: {p.name} (ID: {p.id}, Code: {p.invite_code})")
        except Exception as e:
            print(f"Error: {e}")
            import traceback
            traceback.print_exc()

if __name__ == "__main__":
    asyncio.run(test_get_my_pools())
