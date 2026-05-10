
import asyncio
from sqlalchemy import select
from app.database import async_session_maker
from app.models.admin_content import AdminContentBlock

async def check_content():
    async with async_session_maker() as db:
        stmt = select(AdminContentBlock)
        result = await db.execute(stmt)
        blocks = result.scalars().all()
        print(f"Total Content Blocks: {len(blocks)}")
        for b in blocks:
            print(f"Slug: {b.section_slug}, Title: {b.title}, Active: {b.is_active}")

if __name__ == "__main__":
    asyncio.run(check_content())
