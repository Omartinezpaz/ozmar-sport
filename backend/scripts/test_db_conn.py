import asyncio
import asyncpg

async def test():
    try:
        # Intento 1: root .env pass
        print("Probando ozmar_sport_2026...")
        conn = await asyncpg.connect(user='ozmar', password='ozmar_sport_2026', host='127.0.0.1', database='ozmar_sport')
        print("CONECTADO con ozmar_sport_2026")
        await conn.close()
        return
    except Exception as e:
        print(f"Error 1: {e}")

    try:
        # Intento 2: backend .env pass
        print("Probando ozmar_password...")
        conn = await asyncpg.connect(user='ozmar', password='ozmar_password', host='127.0.0.1', database='ozmar_sport')
        print("CONECTADO con ozmar_password")
        await conn.close()
    except Exception as e:
        print(f"Error 2: {e}")

if __name__ == "__main__":
    asyncio.run(test())
