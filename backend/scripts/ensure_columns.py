import asyncio
import os
from sqlalchemy import text
from sqlalchemy.ext.asyncio import create_async_engine

# Load credentials from .env
from dotenv import load_dotenv
load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")

async def column_exists(conn, table, column):
    query = text(f"""
        SELECT EXISTS (
            SELECT 1 FROM information_schema.columns 
            WHERE table_name = '{table}' AND column_name = '{column}'
        );
    """)
    res = await conn.execute(query)
    return res.scalar()

async def fix_users_table():
    engine = create_async_engine(DATABASE_URL, echo=True)
    async with engine.begin() as conn:
        print("--- Reparando tabla 'users' ---")
        columns = {
            "uuid": "UUID",
            "is_public": "BOOLEAN DEFAULT TRUE",
            "public_bio": "VARCHAR(200)",
            "rating": "FLOAT DEFAULT 0.0",
            "total_points": "FLOAT DEFAULT 0.0",
            "current_streak": "INTEGER DEFAULT 0",
            "stripe_customer_id": "VARCHAR(100)",
            "stripe_subscription_id": "VARCHAR(100)",
            "subscription_status": "VARCHAR(20) DEFAULT 'inactive'",
            "subscription_tier": "VARCHAR(20)",
            "telegram_id": "BIGINT",
            "telegram_prefs": "JSON",
            "totp_secret": "VARCHAR(32)",
            "totp_enabled": "BOOLEAN DEFAULT FALSE",
            "last_login_at": "TIMESTAMP WITH TIME ZONE"
        }
        for col, col_type in columns.items():
            if not await column_exists(conn, 'users', col):
                try:
                    await conn.execute(text(f"ALTER TABLE users ADD COLUMN {col} {col_type};"))
                    print(f"   [OK] Columna '{col}' añadida.")
                except Exception as e:
                    print(f"   [ERROR] No se pudo añadir '{col}': {e}")
            else:
                print(f"   [SKIP] Columna '{col}' ya existe.")
    await engine.dispose()

if __name__ == "__main__":
    asyncio.run(fix_users_table())
