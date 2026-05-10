import asyncio
from sqlalchemy import text
from app.database import engine

async def fix_prediction_columns():
    print("[OZMAR] Verificando columnas de la tabla 'predictions'...")
    async with engine.begin() as conn:
        # Lista de columnas que DEBERÍAN existir
        columns_to_add = [
            ("over_25_prob", "FLOAT DEFAULT 0.0"),
            ("btts_prob", "FLOAT DEFAULT 0.0"),
            ("market_odds_home", "FLOAT"),
            ("market_odds_draw", "FLOAT"),
            ("market_odds_away", "FLOAT"),
            ("ev_value", "FLOAT DEFAULT 0.0"),
            ("is_value_bet", "BOOLEAN DEFAULT FALSE"),
            ("stake_unit", "FLOAT DEFAULT 1.0"),
            ("ai_reasoning", "TEXT"),
            ("model_version", "VARCHAR(50) DEFAULT 'v1.0.0'")
        ]
        
        for col_name, col_type in columns_to_add:
            try:
                await conn.execute(text(f"ALTER TABLE predictions ADD COLUMN IF NOT EXISTS {col_name} {col_type}"))
                print(f"[OK] Columna '{col_name}' verificada/añadida.")
            except Exception as e:
                print(f"[ERROR] Error al añadir '{col_name}': {e}")

if __name__ == "__main__":
    asyncio.run(fix_prediction_columns())
