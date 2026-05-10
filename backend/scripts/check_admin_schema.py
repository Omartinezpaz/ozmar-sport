import asyncio
import os
from sqlalchemy import text
from sqlalchemy.ext.asyncio import create_async_engine
from dotenv import load_dotenv
load_dotenv()

async def check_schema():
    DATABASE_URL = os.getenv("DATABASE_URL")
    engine = create_async_engine(DATABASE_URL)
    async with engine.begin() as conn:
        print("--- COLUMNS IN 'ad_slots' ---")
        res = await conn.execute(text("SELECT column_name FROM information_schema.columns WHERE table_name = 'ad_slots'"))
        for row in res:
            print(f" - {row[0]}")
            
        print("\n--- COLUMNS IN 'admin_content_blocks' ---")
        res = await conn.execute(text("SELECT column_name FROM information_schema.columns WHERE table_name = 'admin_content_blocks'"))
        for row in res:
            print(f" - {row[0]}")
    await engine.dispose()

if __name__ == "__main__":
    asyncio.run(check_schema())
