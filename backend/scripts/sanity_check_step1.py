import asyncio
import uuid
from app.database import async_session_maker
from app.models.user import User
from app.models.bankroll import UserBankrollSettings
from sqlalchemy import select

async def sanity_check_user_bankroll():
    print("[PASO 1] Probando creacion de Usuario + Bankroll...")
    async with async_session_maker() as db:
        test_email = f"tester_{uuid.uuid4().hex[:6]}@ozmar.com"
        
        # 1. Crear usuario
        user = User(
            email=test_email,
            username=test_email.split('@')[0],
            password_hash="fake_hash",
            role="free"
        )
        db.add(user)
        await db.flush() # Para user.id
        
        # 2. Crear bankroll (Simulando lo que haria el Service)
        bankroll = UserBankrollSettings(
            user_id=user.id,
            total_bankroll=100.0,
            k_strategy="moderate_50"
        )
        db.add(bankroll)
        await db.commit()
        
        print(f"OK: Usuario '{test_email}' creado con ID {user.id}")
        
        # 3. Verificar
        result = await db.execute(select(User).where(User.id == user.id))
        user_db = result.scalar_one_or_none()
        
        result_br = await db.execute(select(UserBankrollSettings).where(UserBankrollSettings.user_id == user.id))
        bankroll_db = result_br.scalar_one_or_none()
        
        if user_db and bankroll_db:
            print("EXITO: Vinculacion Usuario <-> Bankroll funciona correctamente.")
        else:
            print("ERROR: Fallo la verificacion de datos en la DB.")

if __name__ == "__main__":
    asyncio.run(sanity_check_user_bankroll())
