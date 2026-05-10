
import asyncio
from sqlalchemy.ext.asyncio import create_async_engine

async def test_conn():
    # Trying 5432 because that's where the service is listening
    url = "postgresql+asyncpg://ozmar:ozmar_sport_2026@localhost:5432/ozmar_sport"
    engine = create_async_engine(url)
    try:
        async with engine.connect() as conn:
            print("Successfully connected to 5432!")
    except Exception as e:
        print(f"Failed to connect to 5432: {e}")
    finally:
        await engine.dispose()

if __name__ == "__main__":
    asyncio.run(test_conn())
