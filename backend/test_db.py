import asyncio
from app.database import async_session_maker
from sqlalchemy import text

async def test():
    try:
        async with async_session_maker() as s:
            result = await s.execute(text('SELECT 1'))
            print(f"DB Result: {result.scalar()}")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    asyncio.run(test())
