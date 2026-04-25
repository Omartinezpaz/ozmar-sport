import asyncio
from sqlalchemy import text
from app.database import engine

async def drop_conflicting_tables():
    async with engine.begin() as conn:
        print("Dropping conflicting tables...")
        await conn.execute(text("DROP TABLE IF EXISTS ad_slots CASCADE;"))
        await conn.execute(text("DROP TABLE IF EXISTS site_config CASCADE;"))
        await conn.execute(text("DROP TABLE IF EXISTS section_order CASCADE;"))
        await conn.execute(text("DROP TABLE IF EXISTS content_items CASCADE;"))
        await conn.execute(text("DROP TABLE IF EXISTS admin_audit_logs CASCADE;"))
        print("Done.")

if __name__ == "__main__":
    asyncio.run(drop_conflicting_tables())
