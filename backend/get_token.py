
import asyncio
from app.core.security import create_access_token
from app.database import async_session_maker
from app.models.user import User
from sqlalchemy import select
from app.config import settings

async def get_admin_token():
    print(f"Using Secret: {settings.SECRET_KEY}")
    async with async_session_maker() as db:
        result = await db.execute(select(User).where(User.username == 'admin'))
        user = result.scalar_one_or_none()
        if user:
            token = create_access_token({"sub": user.username})
            print(token)
        else:
            # Si no existe, usamos el bypass de security.py simplemente generando el token para 'admin'
            token = create_access_token({"sub": 'admin'})
            print(token)

if __name__ == "__main__":
    asyncio.run(get_admin_token())
