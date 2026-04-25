class MockBot:
    def __init__(self, *args, **kwargs): pass
    async def set_webhook(self, *args, **kwargs): pass
    async def send_message(self, *args, **kwargs): pass

class MockDispatcher:
    def __init__(self, *args, **kwargs): pass
    def message(self, *args, **kwargs):
        def decorator(f): return f
        return decorator
    async def feed_update(self, *args, **kwargs): pass

try:
    from aiogram import Bot, Dispatcher, types
    from aiogram.types import Message, InlineKeyboardMarkup, InlineKeyboardButton
    from aiogram.filters import Command
    from aiogram.utils.token import TokenValidationError
    HAS_AIOGRAM = True
except ImportError:
    HAS_AIOGRAM = False
    Bot = MockBot
    Dispatcher = MockDispatcher
    types = type('MockTypes', (), {'Update': MockBot})
    Message = MockBot
    InlineKeyboardMarkup = MockBot
    InlineKeyboardButton = MockBot
    Command = lambda x: x

from sqlalchemy import select
from app.database import async_session_maker
from app.models.user import User
from app.config import settings

BOT_TOKEN = settings.TELEGRAM_BOT_TOKEN
FRONTEND_URL = settings.FRONTEND_URL

bot = None
dp = None

if HAS_AIOGRAM and BOT_TOKEN and ":" in BOT_TOKEN:
    try:
        bot = Bot(token=BOT_TOKEN)
        dp = Dispatcher()
    except Exception as e:
        import logging
        logging.warning(f"⚠️ Telegram Bot falló al iniciar: {e}. Usando MockBot.")
        bot = MockBot()
        dp = MockDispatcher()
else:
    bot = MockBot()
    dp = MockDispatcher()

@dp.message(Command("start"))
async def cmd_start(message: Message):
    """
    Maneja el comando /start. Si incluye un token, vincula la cuenta.
    """
    if message.text and "link_" in message.text:
        token = message.text.split("link_")[1]
        async with async_session_maker() as db:
            # Buscamos al usuario por el token en sus preferencias
            # Usamos una búsqueda simple en el campo JSON
            result = await db.execute(select(User))
            users = result.scalars().all()
            
            target_user = None
            for user in users:
                if user.telegram_prefs and user.telegram_prefs.get("link_token") == token:
                    target_user = user
                    break
            
            if target_user:
                # Comprobamos si el telegram_id ya está en uso
                id_exists = await db.execute(select(User).where(User.telegram_id == message.from_user.id))
                if id_exists.scalar_one_or_none():
                     await message.answer("⚠️ Este ID de Telegram ya está vinculado a otra cuenta.")
                     return

                target_user.telegram_id = message.from_user.id
                # Update JSON prefs
                new_prefs = target_user.telegram_prefs.copy()
                new_prefs["link_token"] = None
                target_user.telegram_prefs = new_prefs
                
                db.add(target_user)
                await db.commit()
                await message.answer("✅ Cuenta vinculada correctamente. Ya eres parte de la Élite de OZMAR Sports.")
            else:
                await message.answer("❌ Token inválido o expirado. Genera uno nuevo en tu Dashboard.")
    else:
        kb = InlineKeyboardMarkup(inline_keyboard=[[
            InlineKeyboardButton(text="🔗 Vincular Cuenta Web", url=f"{FRONTEND_URL}/dashboard/mis-quinielas")
        ]])
        await message.answer(
            "👋 ¡Bienvenido a **OZMAR Sports Bot**!\n\n"
            "Soy tu asistente para recibir alertas de trading deportivo en tiempo real y gestionar tus participaciones.\n\n"
            "Para comenzar, vincula tu cuenta usando el botón de abajo.",
            reply_markup=kb,
            parse_mode="Markdown"
        )

@dp.message(Command("alertas"))
async def cmd_alertas(message: Message):
    """Activa o desactiva alertas directamente desde Telegram."""
    async with async_session_maker() as db:
        result = await db.execute(select(User).where(User.telegram_id == message.from_user.id))
        user = result.scalar_one_or_none()
        
        if not user:
            await message.answer("⚠️ No tienes una cuenta vinculada. Usa /start para comenzar.")
            return
            
        current = user.telegram_prefs.get("alerts", True)
        new_prefs = user.telegram_prefs.copy()
        new_prefs["alerts"] = not current
        user.telegram_prefs = new_prefs
        
        db.add(user)
        await db.commit()
        
        status = "ACTIVADAS ✅" if not current else "DESACTIVADAS 🔇"
        await message.answer(f"🔔 Alertas {status}")

@dp.message(Command("picks"))
async def cmd_picks(message: Message):
    """Envía link directo a la sección de picks."""
    kb = InlineKeyboardMarkup(inline_keyboard=[[
        InlineKeyboardButton(text="📊 Panel de Picks VIP", url=f"{FRONTEND_URL}/dashboard/picks")
    ]])
    await message.answer("🚀 Accede al análisis en tiempo real en la Bóveda de Picks.", reply_markup=kb)
