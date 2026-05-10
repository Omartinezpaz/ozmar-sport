import asyncio
import asyncpg
import os

async def check_db():
    user = os.getenv('POSTGRES_USER', 'ozmar')
    password = os.getenv('POSTGRES_PASSWORD', 'ozmar_password')
    database = os.getenv('POSTGRES_DB', 'ozmar_sport')
    host = os.getenv('POSTGRES_SERVER', 'localhost')
    port = os.getenv('POSTGRES_PORT', '5432')
    
    try:
        conn = await asyncpg.connect(
            user=user,
            password=password,
            database=database,
            host=host,
            port=port
        )
        print(f"Successfully connected to the database '{database}' on {host}:{port}!")
        await conn.close()
    except Exception as e:
        print(f"Error connecting to the database: {e}")

if __name__ == "__main__":
    asyncio.run(check_db())
