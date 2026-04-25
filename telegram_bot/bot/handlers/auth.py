"""Manejadores de autenticación y vinculación de cuentas"""
from telegram import Update, InlineKeyboardButton, InlineKeyboardMarkup
from telegram.ext import ContextTypes
from bot.config import bot_config

from bot.services.api_client import BackendAPIClient

async def start(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Comando /start: Bienvenida y vinculación de cuenta"""
    user = update.effective_user
    chat_id = user.id
    
    # Generar token real llamando al Backend
    api = BackendAPIClient(base_url=bot_config.API_BASE_URL)
    token = await api.create_link_token(telegram_id=chat_id, username=user.username)
    await api.aclose()

    if not token:
        await update.message.reply_text(
            "❌ *Error de conexión:* No pudimos generar tu enlace de vinculación.\n"
            "Por favor, inténtalo de nuevo en unos minutos.",
            parse_mode="Markdown"
        )
        return

    # Usamos la URL del frontend configurada
    # Asumimos que Settings (backend) -> bot_config (bot) tienen FRONTEND_URL coincidente
    # Si no, usamos localhost:3000 como fallback seguro para dev
    frontend_base = getattr(bot_config, "FRONTEND_URL", "http://localhost:3000")
    link_url = f"{frontend_base}/auth/link-telegram?token={token}"
    
    keyboard = [[InlineKeyboardButton("🚀 Vincular mi cuenta ahora", url=link_url)]]
    reply_markup = InlineKeyboardMarkup(keyboard)
    
    await update.message.reply_text(
        f"👋 ¡Hola {user.first_name}!\n\n"
        f"Bienvenido a *Ozmar Sport*, el motor de predicciones más letal del mercado 🏆.\n\n"
        f"Para activar las notificaciones push y tus análisis personalizados, necesitamos conectar tu Telegram:\n\n"
        f"1️⃣ Haz clic en el botón de abajo\n"
        f"2️⃣ Confirma en nuestra plataforma web\n"
        f"3️⃣ Recibe alertas premium al instante 🔥",
        reply_markup=reply_markup,
        parse_mode="Markdown"
    )

async def help_command(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Comando /ayuda: Lista de comandos disponibles"""
    await update.message.reply_text(
        "📋 *Comandos disponibles:*\n\n"
        "/start — Registro y bienvenida\n"
        "/hoy — Predicciones del día (IA)\n"
        "/live — Ver marcadores en tiempo real\n"
        "/suscripcion — Ver mi plan actual\n"
        "/ayuda — Ver este mensaje",
        parse_mode="Markdown"
    )
