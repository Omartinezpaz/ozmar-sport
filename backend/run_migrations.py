import asyncio
import os
from sqlalchemy import text
from sqlalchemy.ext.asyncio import create_async_engine

DATABASE_URL = os.getenv("DATABASE_URL", "postgresql+asyncpg://ozmar:ozmar_password@postgres:5432/ozmar_sport")

async def run_migrations():
    try:
        engine = create_async_engine(DATABASE_URL, echo=True)
        async with engine.begin() as conn:
            script_dir = os.path.dirname(os.path.abspath(__file__))
            sql_file = os.path.join(script_dir, 'fix_owner.sql')
            with open(sql_file, 'r') as f:
                sql = f.read()
            await conn.execute(text(sql))
        print("Success: Owner fixed")
    except Exception as e:
        print(f"Error executing owner fix: {e}")

if __name__ == "__main__":
    asyncio.run(run_migrations())
