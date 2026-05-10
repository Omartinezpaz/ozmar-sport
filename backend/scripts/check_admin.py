import asyncio
from app.database import async_session_maker
from app.models.user import User
from sqlalchemy import select

async def check():
    async with async_session_maker() as db:
        result = await db.execute(select(User).where(User.username == "admin"))
        user = result.scalar_one_or_none()
        if user:
            print(f"USER: {user.username}, ROLE: {user.role}")
        else:
            print("USER NOT FOUND")

asyncio.run(check())
