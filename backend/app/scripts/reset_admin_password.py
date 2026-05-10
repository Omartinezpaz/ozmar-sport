# backend/app/scripts/reset_admin_password.py
import asyncio
import sys
import os

# Añadir el path raíz para importar app
sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))

from app.database import async_session_maker
from app.models.user import User
from app.core.security import get_password_hash
from sqlalchemy import select

async def reset_admin_password():
    async with async_session_maker() as db:
        result = await db.execute(select(User).where(User.username == 'admin'))
        admin = result.scalar_one_or_none()
        
        if admin:
            admin.password_hash = get_password_hash('admin123')
            admin.role = 'admin'  # Asegurarnos de que tenga el rol
            admin.is_active = True
            await db.commit()
            print("Contraseña de administrador reseteada a: admin123")
        else:
            print("Usuario 'admin' no encontrado.")

if __name__ == "__main__":
    asyncio.run(reset_admin_password())
