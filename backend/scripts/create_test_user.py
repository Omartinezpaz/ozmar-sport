import asyncio
import os
import sys
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine, async_sessionmaker
from sqlalchemy import text

# Ajustar ruta
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))
from app.models.user import User
from app.core.security import get_password_hash

# Usamos localhost para desarrollo local fuera de Docker
DATABASE_URL = "postgresql+asyncpg://ozmar:ozmar_password@localhost:5432/ozmar_sport"
engine = create_async_engine(DATABASE_URL)
async_session = async_sessionmaker(engine, class_=AsyncSession)

async def create_admin():
    async with async_session() as session:
        # Check if user already exists
        from sqlalchemy import select
        result = await session.execute(select(User).where(User.username == "admin"))
        existing_user = result.scalar_one_or_none()
        
        if existing_user:
            print("INFO: El usuario admin ya existe.")
            return

        user = User(
            username="admin",
            email="admin@ozmar-sport.com",
            password_hash=get_password_hash("admin123"),
            role="admin",
            is_active=True,
            first_name="Admin",
            last_name="Ozmar"
        )
        session.add(user)
        try:
            await session.commit()
            print("SUCCESS: Usuario Administrador Creado: admin / admin123")
        except Exception as e:
            await session.rollback()
            print(f"ERROR: No se pudo crear el usuario: {str(e)}")

if __name__ == "__main__":
    asyncio.run(create_admin())
