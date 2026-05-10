import asyncio
import os
from sqlalchemy import text
from sqlalchemy.ext.asyncio import create_async_engine
from dotenv import load_dotenv
load_dotenv()

async def fix_admin_schema():
    DATABASE_URL = os.getenv("DATABASE_URL")
    engine = create_async_engine(DATABASE_URL, echo=True)
    async with engine.begin() as conn:
        print("--- Reparando 'admin_content_blocks' ---")
        await conn.execute(text("""
            CREATE TABLE IF NOT EXISTS admin_content_blocks (
                id SERIAL PRIMARY KEY,
                section_slug VARCHAR(50) NOT NULL,
                content_type VARCHAR(30) NOT NULL,
                title VARCHAR(200),
                config_json JSONB DEFAULT '{}',
                is_active BOOLEAN DEFAULT TRUE,
                order_index INTEGER DEFAULT 0,
                target_audience VARCHAR(20) DEFAULT 'all',
                created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
                updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
            );
        """))
        await conn.execute(text("CREATE INDEX IF NOT EXISTS idx_content_section_active ON admin_content_blocks (section_slug, is_active);"))
        await conn.execute(text("CREATE INDEX IF NOT EXISTS idx_content_order ON admin_content_blocks (section_slug, order_index);"))

        print("--- Reparando 'ad_slots' ---")
        # Verificar si 'slot_name' existe, si no, renombrar 'name' o crearla
        res = await conn.execute(text("SELECT column_name FROM information_schema.columns WHERE table_name = 'ad_slots' AND column_name = 'name'"))
        if res.scalar():
            await conn.execute(text("ALTER TABLE ad_slots RENAME COLUMN name TO slot_name;"))
            print("   [OK] Renombrado 'name' -> 'slot_name'")

        columns_ads = {
            "slot_name": "VARCHAR(50)",
            "ad_type": "VARCHAR(20) DEFAULT 'image'",
            "content_url": "VARCHAR(500)",
            "click_url": "VARCHAR(500)",
            "config_json": "JSONB DEFAULT '{}'",
            "impression_count": "INTEGER DEFAULT 0",
            "click_count": "INTEGER DEFAULT 0",
            "start_date": "TIMESTAMP WITH TIME ZONE",
            "end_date": "TIMESTAMP WITH TIME ZONE",
            "updated_at": "TIMESTAMP WITH TIME ZONE DEFAULT NOW()"
        }
        
        for col, col_type in columns_ads.items():
            res = await conn.execute(text(f"SELECT 1 FROM information_schema.columns WHERE table_name = 'ad_slots' AND column_name = '{col}'"))
            if not res.scalar():
                await conn.execute(text(f"ALTER TABLE ad_slots ADD COLUMN {col} {col_type};"))
                print(f"   [OK] Columna '{col}' añadida.")
        
        await conn.execute(text("""
            CREATE INDEX IF NOT EXISTS idx_ad_slot_name ON ad_slots (slot_name, is_active);
        """))

    print("\n[SUCCESS] Esquema administrativo reparado.")
    await engine.dispose()

if __name__ == "__main__":
    asyncio.run(fix_admin_schema())
