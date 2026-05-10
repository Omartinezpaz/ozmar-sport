import asyncio
from app.database import async_session_maker
from app.models.user import User
from app.core.security import get_password_hash
from sqlalchemy import select

async def create_elite_user():
    async with async_session_maker() as db:
        # Check if exists
        result = await db.execute(select(User).where(User.username == "omartinezpaz"))
        user = result.scalar_one_or_none()
        
        if user:
            print("User already exists. Updating password...")
            user.password_hash = get_password_hash("OzmarElite2026!")
            user.role = "elite"
            user.is_active = True
        else:
            print("Creating new elite user...")
            user = User(
                username="omartinezpaz",
                email="omartinezpaz@ozmar-sport.com",
                password_hash=get_password_hash("OzmarElite2026!"),
                role="elite",
                is_active=True,
                first_name="Omar",
                last_name="Martinez"
            )
            db.add(user)
        
        await db.commit()
        print("[SUCCESS] Elite user 'omartinezpaz' ready.")

if __name__ == "__main__":
    asyncio.run(create_elite_user())
