import asyncio
import os
# pyrefly: ignore [missing-import]
from sqlalchemy import text
# pyrefly: ignore [missing-import]
from sqlalchemy.ext.asyncio import create_async_engine

from dotenv import load_dotenv
if os.path.exists(".env"):
    load_dotenv(".env")
elif os.path.exists("backend/.env"):
    load_dotenv("backend/.env")
DATABASE_URL = os.getenv("DATABASE_URL")

if not DATABASE_URL:
    raise RuntimeError(
        "DATABASE_URL is not set. Please set it via environment variables (e.g., in your .env or docker-compose)."
    )

async def column_exists(conn, table, column):
    query = text(f"""
        SELECT EXISTS (
            SELECT 1 FROM information_schema.columns 
            WHERE table_name = '{table}' AND column_name = '{column}'
        );
    """)
    res = await conn.execute(query)
    return res.scalar()

async def fix_schema():
    engine = create_async_engine(DATABASE_URL, echo=True)
    
    # 1. Reparar Tabla MATCHES
    async with engine.begin() as conn:
        print("--- Reparando tabla 'matches' ---")
        columns_matches = {
            "home_xg": "FLOAT",
            "away_xg": "FLOAT",
            "raw_competition_name": "VARCHAR(255)",
            "created_at": "TIMESTAMP WITH TIME ZONE DEFAULT NOW()",
            "updated_at": "TIMESTAMP WITH TIME ZONE DEFAULT NOW()"
        }
        for col, col_type in columns_matches.items():
            if not await column_exists(conn, 'matches', col):
                await conn.execute(text(f"ALTER TABLE matches ADD COLUMN {col} {col_type};"))
                print(f"   [OK] Columna '{col}' añadida.")
            else:
                print(f"   [SKIP] Columna '{col}' ya existe.")

    # 2. Reparar Tabla PREDICTIONS
    async with engine.begin() as conn:
        print("\n--- Reparando tabla 'predictions' ---")
        
        # Renombres preventivos
        if await column_exists(conn, 'predictions', 'predicted_away_score') and not await column_exists(conn, 'predictions', 'predicted_score_away'):
            await conn.execute(text("ALTER TABLE predictions RENAME COLUMN predicted_away_score TO predicted_score_away;"))
            print("   [OK] Renombrada predicted_away_score -> predicted_score_away")
            
        if await column_exists(conn, 'predictions', 'ai_analysis') and not await column_exists(conn, 'predictions', 'ai_reasoning'):
            await conn.execute(text("ALTER TABLE predictions RENAME COLUMN ai_analysis TO ai_reasoning;"))
            print("   [OK] Renombrada ai_analysis -> ai_reasoning")

        columns_preds = {
            "predicted_score_away": "INTEGER",
            "ai_reasoning": "TEXT",
            "confidence": "VARCHAR(20)",
            "pick": "VARCHAR(100)",
            "odds_taken": "FLOAT DEFAULT 1.0",
            "ev_value": "FLOAT DEFAULT 0.0",
            "stake_unit": "FLOAT DEFAULT 1.0",
            "created_at": "TIMESTAMP WITH TIME ZONE DEFAULT NOW()",
            "updated_at": "TIMESTAMP WITH TIME ZONE DEFAULT NOW()"
        }
        for col, col_type in columns_preds.items():
            if not await column_exists(conn, 'predictions', col):
                await conn.execute(text(f"ALTER TABLE predictions ADD COLUMN {col} {col_type};"))
                print(f"   [OK] Columna '{col}' añadida.")
            else:
                print(f"   [SKIP] Columna '{col}' ya existe.")

    # 3. Reparar Tabla API_SYNC_LOGS
    async with engine.begin() as conn:
        print("\n--- Reparando tabla 'api_sync_logs' ---")
        columns_sync = {
            "task_name": "VARCHAR(255)",
            "status": "VARCHAR(50) DEFAULT 'success'",
            "duration_sec": "FLOAT DEFAULT 0.0",
            "rows_affected": "INTEGER DEFAULT 0"
        }
        for col, col_type in columns_sync.items():
            if not await column_exists(conn, 'api_sync_logs', col):
                await conn.execute(text(f"ALTER TABLE api_sync_logs ADD COLUMN {col} {col_type};"))
                print(f"   [OK] Columna '{col}' añadida.")
            else:
                print(f"   [SKIP] Columna '{col}' ya existe.")

    # 4. Reparar Tabla WORLD_CUP_PREDICTIONS
    async with engine.begin() as conn:
        print("\n--- Reparando tabla 'world_cup_predictions' ---")
        columns_wc = {
            "penalty_winner_id": "VARCHAR(50)"
        }
        for col, col_type in columns_wc.items():
            if not await column_exists(conn, 'world_cup_predictions', col):
                await conn.execute(text(f"ALTER TABLE world_cup_predictions ADD COLUMN {col} {col_type};"))
                print(f"   [OK] Columna '{col}' añadida.")
            else:
                print(f"   [SKIP] Columna '{col}' ya existe.")

    print("\n[SUCCESS] Reparacion de esquema completada exitosamente.")
    await engine.dispose()

if __name__ == "__main__":
    asyncio.run(fix_schema())
