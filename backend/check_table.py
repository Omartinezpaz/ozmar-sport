
import asyncio
import os
import sys

# Add the backend directory to sys.path
sys.path.append(os.getcwd())

from sqlalchemy import text
from app.database import engine

async def check_columns():
    async with engine.connect() as conn:
        print("Checking columns for 'matches' table...")
        result = await conn.execute(text("""
            SELECT column_name, data_type 
            FROM information_schema.columns 
            WHERE table_name = 'matches'
        """))
        columns = result.fetchall()
        for col in columns:
            print(f"Column: {col[0]}, Type: {col[1]}")

if __name__ == "__main__":
    asyncio.run(check_columns())
