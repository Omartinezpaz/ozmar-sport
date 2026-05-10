
import asyncio
import logging
from sqlalchemy import text
from app.database import engine

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

async def fix_code_nullable():
    async with engine.begin() as conn:
        logger.info("Making code column nullable in countries table...")
        await conn.execute(text("ALTER TABLE countries ALTER COLUMN code DROP NOT NULL;"))
        logger.info("Column fixed successfully.")

if __name__ == "__main__":
    asyncio.run(fix_code_nullable())
