import asyncio
import os
from sqlalchemy import text
from sqlalchemy.ext.asyncio import create_async_engine
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")

async def get_table_schema(conn, table_name):
    query = text(f"""
        SELECT column_name, data_type, character_maximum_length, is_nullable
        FROM information_schema.columns
        WHERE table_name = '{table_name}'
        ORDER BY ordinal_position;
    """)
    result = await conn.execute(query)
    return result.fetchall()

async def audit_schema():
    if not DATABASE_URL:
        print("Error: DATABASE_URL not found in .env")
        return

    engine = create_async_engine(DATABASE_URL)
    async with engine.connect() as conn:
        tables = ["subscription_plans", "user_subscriptions"]
        
        for table in tables:
            print(f"\n--- Auditando tabla: {table} ---")
            schema = await get_table_schema(conn, table)
            if not schema:
                print(f"La tabla '{table}' no existe en la base de datos.")
            else:
                print(f"{'Columna':<25} | {'Tipo':<15} | {'Long.':<5} | {'Nullable':<10}")
                print("-" * 65)
                for row in schema:
                    col, dtype, length, nullable = row
                    length = length if length else ""
                    print(f"{col:<25} | {dtype:<15} | {str(length):<5} | {nullable:<10}")

    await engine.dispose()

if __name__ == "__main__":
    asyncio.run(audit_schema())
