import asyncio
from sqlalchemy.ext.asyncio import create_async_engine
from sqlalchemy import inspect
import os
from dotenv import load_dotenv

load_dotenv()

async def check_indexes():
    db_url = os.getenv("DATABASE_URL")
    if not db_url:
        print("DATABASE_URL not found")
        return
    
    engine = create_async_engine(db_url)
    async with engine.connect() as conn:
        def get_indexes(connection):
            inspector = inspect(connection)
            return inspector.get_indexes('ad_slots')
            
        indexes = await conn.run_sync(get_indexes)
        print(f"Indexes for 'ad_slots':")
        for idx in indexes:
            print(f"- {idx['name']} (columns: {idx['column_names']})")
    
    await engine.dispose()

if __name__ == "__main__":
    asyncio.run(check_indexes())
