"""Orquestador principal del Bot de Telegram"""
import logging
import asyncio
from telegram import Update
from telegram.ext import Application, CommandHandler, ContextTypes, CallbackQueryHandler
from bot.config import bot_config
from bot.handlers.auth import start, help_command
from bot.handlers.matches import hoy, live
from bot.handlers.top import top
from bot.handlers.callbacks import match_callback_handler
from bot.handlers.subscribe import subscribe, pay_callback_handler
from bot.handlers.plan import mi_plan
from bot.handlers.value import valor
from bot.handlers.alerts import alertas, prefs_callback_handler
from bot.handlers.history import historial

# Configuración de logs
logging.basicConfig(
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
    level=logging.INFO
)
logger = logging.getLogger(__name__)

async def post_init(application: Application):
    """Configuración de comandos en el menú de Telegram al iniciar"""
    await application.bot.set_my_commands([
        ("start", "🚀 Iniciar y vincular"),
        ("hoy", "📊 Predicciones de hoy"),
        ("top", "🔥 Top Picks (Alta Confianza)"),
        ("live", "⚡ Marcadores en vivo"),
        ("historial", "📈 Auditoría de rendimiento"),
        ("ayuda", "📋 Lista de comandos"),
    ])
    logger.info("✅ Comandos de Telegram registrados exitosamente")

def main():
    """Ejecuta el bot en modo Polling (Desarrollo) o Webhook (Producción)"""
    if not bot_config.TELEGRAM_BOT_TOKEN:
        logger.error("❌ TELEGRAM_BOT_TOKEN no detectado. Saliendo...")
        return
    
    # Construir la aplicación
    application = (
        Application.builder()
        .token(bot_config.TELEGRAM_BOT_TOKEN)
        .post_init(post_init)
        .build()
    )
    
    # Registrar Handlers
    application.add_handler(CommandHandler("start", start))
    application.add_handler(CommandHandler("ayuda", help_command))
    application.add_handler(CommandHandler("hoy", hoy))
    application.add_handler(CommandHandler("top", top))
    application.add_handler(CommandHandler("live", live))
    application.add_handler(CommandHandler("subscribe", subscribe))
    application.add_handler(CommandHandler("mi_plan", mi_plan))
    application.add_handler(CommandHandler("valor", valor))
    application.add_handler(CommandHandler("alertas", alertas))
    application.add_handler(CommandHandler("historial", historial))
    
    # Handlers de Callbacks (Interacciones)
    application.add_handler(CallbackQueryHandler(pay_callback_handler, pattern="^pay_plan_"))
    application.add_handler(CallbackQueryHandler(prefs_callback_handler, pattern="^(prefs_|tgl_|set_eff_)"))
    application.add_handler(CallbackQueryHandler(match_callback_handler))
    
    logger.info("🤖 Bot de Telegram iniciado y listo para recibir comandos.")
    
    # Polling por defecto en modo DEBUG
    if bot_config.BOT_DEBUG:
        application.run_polling(drop_pending_updates=True)
    else:
        # Aquí iría la configuración de Webhook
        application.run_polling()

if __name__ == "__main__":
    main()
