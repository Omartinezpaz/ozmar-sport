from telegram import Update, InlineKeyboardButton, InlineKeyboardMarkup
from telegram.ext import ContextTypes, CommandHandler
import logging

logger = logging.getLogger(__name__)

async def mis_quinielas(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Muestra un resumen de las quinielas del usuario."""
    # En producción haríamos fetch a la API. Aquí simulamos el acceso.
    msg = (
        "🎯 *Tus Quinielas Activas*\n\n"
        "1. *Quiniela de hoy* — 15 pts (Top #3)\n"
        "2. *Champions League* — 0 pts (Próximamente)\n\n"
        "🔗 Gestiona tus picks en: [ozmar.sport/quiniela](https://ozmar.sport/quiniela)"
    )
    await update.message.reply_text(msg, parse_mode="Markdown")

async def register_handlers(application):
    application.add_handler(CommandHandler("mis_quinielas", mis_quinielas))
    logger.info("✅ Handlers de quinielas registrados en Bot")
