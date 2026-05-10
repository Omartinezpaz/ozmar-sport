import asyncio
from app.database import async_session_maker
from app.models.user import User
from app.core.security import get_password_hash
from sqlalchemy import select

async def create_admin():
    async with async_session_maker() as db:
        result = await db.execute(select(User).where(User.username == "admin"))
        user = result.scalar_one_or_none()
        if user:
            user.role = "admin"
            user.password_hash = get_password_hash("admin123")
        else:
            user = User(
                username="admin",
                email="admin@ozmar-sport.com",
                password_hash=get_password_hash("admin123"),
                role="admin",
                is_active=True,
                is_verified=True
            )
            db.add(user)
        await db.commit()
        print("ADMIN CREATED SUCCESSFULLY")

asyncio.run(create_admin())
