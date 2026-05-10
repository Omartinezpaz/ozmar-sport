# backend/app/scripts/test_telegram_link.py
import asyncio
import os
import sys

# Añadir el directorio raíz al path para poder importar la app
sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))

from app.database import async_session_maker
from app.models.user import User
from sqlalchemy import select

async def test_link():
    async with async_session_maker() as db:
        # 1. Obtener usuario de prueba (Oscar)
        stmt = select(User).where(User.email == "omartinezpaz@ozmar-sport.com")
        result = await db.execute(stmt)
        user = result.scalar_one_or_none()
        
        if not user:
            print("❌ Usuario no encontrado.")
            return

        print(f"👤 Usuario: {user.email} | Tier: {user.tier}")
        
        # 2. Generar token (simulando el endpoint)
        import secrets
        from app.config import settings
        token = secrets.token_hex(8)
        
        new_prefs = (user.telegram_prefs or {}).copy()
        new_prefs["link_token"] = token
        user.telegram_prefs = new_prefs
        
        db.add(user)
        await db.commit()
        
        link = f"https://t.me/{settings.TELEGRAM_BOT_USERNAME}?start=link_{token}"
        print(f"🔗 Link generado: {link}")
        print(f"🔑 Token guardado: {token}")
        
        # 3. Verificar en DB
        await db.refresh(user)
        print(f"✅ Verificación en DB: {user.telegram_prefs.get('link_token') == token}")

if __name__ == "__main__":
    asyncio.run(test_link())
