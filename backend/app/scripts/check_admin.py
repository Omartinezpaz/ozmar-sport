# backend/app/scripts/check_admin.py
import asyncio
import sys
import os

# Añadir el path raíz para importar app
sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))

from app.database import async_session_maker
from app.models.user import User
from sqlalchemy import select

async def check_admin():
    async with async_session_maker() as db:
        result = await db.execute(select(User).where(User.role == 'admin'))
        admins = result.scalars().all()
        if admins:
            for admin in admins:
                print(f"Admin encontrado: {admin.username} (Email: {admin.email})")
        else:
            print("No se encontraron administradores.")

if __name__ == "__main__":
    asyncio.run(check_admin())
