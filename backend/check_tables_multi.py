
import asyncio
import os
import sys

# Add the backend directory to sys.path
sys.path.append(os.getcwd())

from sqlalchemy import text
from app.database import engine

async def check_columns():
    async with engine.connect() as conn:
        for table in ['predictions']:
            print(f"--- Columns for '{table}' table ---")
            result = await conn.execute(text(f"""
                SELECT column_name, data_type 
                FROM information_schema.columns 
                WHERE table_name = '{table}'
            """))
            columns = result.fetchall()
            for col in columns:
                print(f"Column: {col[0]}, Type: {col[1]}")
            print()

if __name__ == "__main__":
    asyncio.run(check_columns())
