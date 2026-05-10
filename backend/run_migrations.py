import asyncio
import os
import sys
from fix_schema import fix_schema

async def run_migrations():
    print("🚀 Iniciando procesos de estabilización de base de datos...")
    
    # Validar DATABASE_URL
    DATABASE_URL = os.getenv("DATABASE_URL")
    if not DATABASE_URL:
        print("❌ Error: DATABASE_URL no está definida en las variables de entorno.")
        sys.exit(1)

    # 1. Corregir esquema (Añadir columnas faltantes)
    print("\n[STEP 1] Ejecutando fix_schema.py...")
    try:
        await fix_schema()
    except Exception as e:
        print(f"❌ Error crítico en fix_schema: {e}")
        sys.exit(1)

    # 2. Corregir permisos (fix_owner.sql)
    print("\n[STEP 2] Aplicando fix_owner.sql...")
    from sqlalchemy import text
    from sqlalchemy.ext.asyncio import create_async_engine
    
    engine = create_async_engine(DATABASE_URL)
    try:
        sql_path = os.path.join(os.path.dirname(__file__), 'fix_owner.sql')
        if os.path.exists(sql_path):
            with open(sql_path, 'r') as f:
                sql_content = f.read()
            
            async with engine.begin() as conn:
                for statement in sql_content.split(';'):
                    if statement.strip():
                        await conn.execute(text(statement))
            print("   [OK] Permisos corregidos exitosamente.")
        else:
            print("   [SKIP] fix_owner.sql no encontrado.")
    except Exception as e:
        print(f"❌ Error crítico al aplicar fix_owner.sql: {e}")
        sys.exit(1)
    finally:
        await engine.dispose()

    print("\n✅ Proceso de migración y estabilización completado con éxito.")

if __name__ == "__main__":
    try:
        asyncio.run(run_migrations())
    except KeyboardInterrupt:
        sys.exit(1)
    except Exception:
        sys.exit(1)
