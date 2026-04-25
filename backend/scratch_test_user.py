
import asyncio
from sqlalchemy import select
from app.database import async_session_maker
from app.models.user import User

async def test_user_tier():
    async with async_session_maker() as db:
        result = await db.execute(select(User).limit(1))
        user = result.scalar_one_or_none()
        if user:
            print(f"User: {user.username}")
            try:
                print(f"Tier: {user.tier}")
            except AttributeError as e:
                print(f"Error: {e}")
            
            print(f"Subscription Tier: {user.subscription_tier}")
            print(f"Role: {user.role}")

if __name__ == "__main__":
    asyncio.run(test_user_tier())
