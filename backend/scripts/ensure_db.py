import asyncio
import asyncpg
import sys

async def check_and_create_db():
    try:
        conn = await asyncpg.connect(user='ozmar', password='ozmar_sport_2026', host='localhost', database='postgres')
        databases = await conn.fetch('SELECT datname FROM pg_database')
        db_names = [db['datname'] for db in databases]
        
        if 'ozmar_sport' not in db_names:
            print("INFO: Creando base de datos 'ozmar_sport'...")
            await conn.execute('CREATE DATABASE ozmar_sport')
            print("SUCCESS: Base de datos 'ozmar_sport' creada.")
        else:
            print("INFO: La base de datos 'ozmar_sport' ya existe.")
        
        await conn.close()
    except Exception as e:
        print(f"ERROR: {str(e)}")

if __name__ == "__main__":
    asyncio.run(check_and_create_db())
