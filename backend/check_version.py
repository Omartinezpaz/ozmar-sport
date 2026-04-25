
import asyncio
import os
import sys

# Add the backend directory to sys.path
sys.path.append(os.getcwd())

from sqlalchemy import text
from app.database import engine

async def check_version():
    async with engine.connect() as conn:
        try:
            result = await conn.execute(text("SELECT version_num FROM alembic_version"))
            version = result.scalar()
            print(f"Current Alembic Version in DB: {version}")
        except Exception as e:
            print(f"Error reading alembic_version: {e}")

if __name__ == "__main__":
    asyncio.run(check_version())
