"""Manejador de configuración de alertas de usuario"""
import logging
from telegram import Update, InlineKeyboardButton, InlineKeyboardMarkup
from telegram.ext import ContextTypes
from bot.utils.limiter import limit_bot_commands

logger = logging.getLogger(__name__)

@limit_bot_commands(endpoint="alertas", limit=10)
async def alertas(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Permite al usuario configurar sus preferencias de alertas Pro."""
    # En una implementación real, esto consultaría el nivel del usuario
    # Por ahora simulamos el panel de control
    
    keyboard = [
        [
            InlineKeyboardButton("📊 Min EV: +5%", callback_data="cfg_ev_5"),
            InlineKeyboardButton("🔥 Min EV: +10%", callback_data="cfg_ev_10")
        ],
        [
            InlineKeyboardButton("🏆 Solo Ligas Top", callback_data="cfg_league_top"),
            InlineKeyboardButton("🌍 Todas las Ligas", callback_data="cfg_league_all")
        ],
        [
            InlineKeyboardButton("🔔 Sonido ON", callback_data="cfg_sound_on"),
            InlineKeyboardButton("🔕 Silencio", callback_data="cfg_sound_off")
        ],
        [InlineKeyboardButton("✅ Guardar Configuración", callback_data="cfg_save")]
    ]
    
    reply_markup = InlineKeyboardMarkup(keyboard)
    
    await update.message.reply_text(
        "⚙️ *CONFIGURACIÓN DE ALERTAS 'SNIPER'* 🚨\n\n"
        "Personaliza cómo y cuándo quieres recibir las señales de valor en tiempo real.\n\n"
        "• *Umbral de Valor:* Cuanto más alto, mas seguras pero menos frecuentes.\n"
        "• *Filtro de Ligas:* Enfócate en mercados con mayor liquidez.",
        reply_markup=reply_markup,
        parse_mode="Markdown"
    )
