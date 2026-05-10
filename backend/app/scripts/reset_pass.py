# backend/app/scripts/reset_pass.py
import asyncio
import os
import sys
from sqlalchemy import update

sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))

from app.database import async_session_maker
from app.core.security import get_password_hash
from app.models.user import User

async def reset():
    async with async_session_maker() as db:
        print("🔐 Reseteando contraseña para 'admin' y 'omartinezpaz'...")
        new_hash = get_password_hash("ozmar2026")
        
        await db.execute(
            update(User)
            .where(User.username.in_(['admin', 'omartinezpaz']))
            .values(hashed_password=new_hash, is_active=True)
        )
        await db.commit()
        print("✅ Contraseñas actualizadas a 'ozmar2026'")

if __name__ == "__main__":
    asyncio.run(reset())
