import asyncio
from sqlalchemy import text
from sqlalchemy.ext.asyncio import create_async_engine

async def run():
    url = "postgresql+asyncpg://ozmar:ozmar_password@127.0.0.1:5433/ozmar_sport"
    engine = create_async_engine(url)
    async with engine.connect() as conn:
        res = await conn.execute(text("SELECT id, username, is_active, role FROM users WHERE username='admin'"))
        print(res.fetchone())
    await engine.dispose()

if __name__ == "__main__":
    asyncio.run(run())
