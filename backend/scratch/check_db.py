import asyncio
import os
from sqlalchemy import text
from sqlalchemy.ext.asyncio import create_async_engine

async def check():
    engine = create_async_engine('postgresql+asyncpg://ozmar:ozmar_password@127.0.0.1:5432/ozmar_sport')
    async with engine.connect() as conn:
        res = await conn.execute(text("SELECT column_name FROM information_schema.columns WHERE table_name = 'predictions'"))
        cols = [r[0] for r in res]
        print(f"Columns in predictions: {cols}")
        
        res = await conn.execute(text("SELECT column_name FROM information_schema.columns WHERE table_name = 'matches'"))
        cols = [r[0] for r in res]
        print(f"Columns in matches: {cols}")
    await engine.dispose()

if __name__ == "__main__":
    asyncio.run(check())
