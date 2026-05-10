
import asyncio
import logging
from sqlalchemy import text
from app.database import engine

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

async def add_column():
    async with engine.begin() as conn:
        logger.info("Checking if external_id exists in countries table...")
        result = await conn.execute(text("""
            SELECT column_name 
            FROM information_schema.columns 
            WHERE table_name='countries' AND column_name='external_id';
        """))
        if not result.fetchone():
            logger.info("Adding external_id column to countries table...")
            await conn.execute(text("ALTER TABLE countries ADD COLUMN external_id VARCHAR(50);"))
            await conn.execute(text("CREATE UNIQUE INDEX ix_countries_external_id ON countries (external_id);"))
            logger.info("Column added successfully.")
        else:
            logger.info("Column external_id already exists.")

if __name__ == "__main__":
    asyncio.run(add_column())
