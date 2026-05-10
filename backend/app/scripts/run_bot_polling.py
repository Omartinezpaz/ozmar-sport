# backend/app/scripts/run_bot_polling.py
import asyncio
import os
import sys
import logging

# Añadir el directorio raíz al path para poder importar la app
sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))

from app.bot.dispatcher import bot, dp, HAS_AIOGRAM

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

async def main():
    if not HAS_AIOGRAM:
        logger.error("❌ Aiogram no está instalado. No se puede iniciar el bot.")
        return

    if not bot or not dp:
        logger.error("❌ Bot o Dispatcher no inicializados. Verifica tu TELEGRAM_BOT_TOKEN.")
        return

    print("🤖 Iniciando Bot de Telegram en modo POLLING para desarrollo...")
    
    # Eliminar cualquier webhook activo para permitir polling
    await bot.delete_webhook(drop_pending_updates=True)
    
    try:
        await dp.start_polling(bot)
    except Exception as e:
        logger.error(f"💥 Error en el loop del bot: {e}")
    finally:
        await bot.session.close()

if __name__ == "__main__":
    asyncio.run(main())
