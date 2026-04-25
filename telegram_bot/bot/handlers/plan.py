"""Manejador de información del plan del usuario"""
import logging
from telegram import Update, InlineKeyboardButton, InlineKeyboardMarkup
from telegram.ext import ContextTypes
from bot.services.api_client import BackendAPIClient
from bot.config import bot_config

logger = logging.getLogger(__name__)

async def mi_plan(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Muestra el estado de la suscripción del usuario."""
    telegram_id = update.effective_user.id
    
    client = BackendAPIClient(base_url=bot_config.API_BASE_URL)
    try:
        # Consultar estado vía el endpoint que creamos antes
        response = await client._client.get(f"/v1/users/telegram/{telegram_id}/status")
        response.raise_for_status()
        data = response.json()
        
        if not data.get("linked"):
            await update.message.reply_text(
                "❌ *Cuenta no vinculada*\n\n"
                "Para ver tu plan, primero vincula tu cuenta de Telegram en la web de Ozmar Sport.",
                parse_mode="Markdown"
            )
            return

        is_pro = data.get("is_pro")
        plan_name = data.get("plan").upper()
        
        status_emoji = "💎" if is_pro else "🆓"
        message = (
            f"{status_emoji} *TU ESTADO EN OZMAR SPORT* {status_emoji}\n"
            f"━━━━━━━━━━━━━━━━━━━━\n\n"
            f"👤 *Usuario:* {data.get('username')}\n"
            f"🏆 *Plan Actual:* `{plan_name}`\n"
            f"✅ *Estado:* {'Activo' if is_pro else 'Básico'}\n\n"
        )
        
        if is_pro:
            message += (
                "🚀 *Beneficios activos:*\n"
                "• Alertas de gol prioritarias\n"
                "• Análisis profundo ilimitado\n"
                "• Soporte VIP habilitado\n"
            )
        else:
            message += (
                "⚠️ *Límites del plan Free:*\n"
                "• Análisis IA limitado (solo básico)\n"
                "• Sin alertas push de goles\n\n"
                "Usa `/subscribe` para mejorar tu nivel."
            )
            
        message += "\n━━━━━━━━━━━━━━━━━━━━"
        
        keyboard = [
            [InlineKeyboardButton("⚙️ Gestionar en la Web", url=f"{bot_config.FRONTEND_URL}/dashboard/suscripcion")]
        ]
        
        await update.message.reply_text(
            message, 
            parse_mode="Markdown", 
            reply_markup=InlineKeyboardMarkup(keyboard)
        )
        
    except Exception as e:
        logger.error(f"Error en comando /mi_plan: {e}")
        await update.message.reply_text("❌ Error al consultar tu perfil. Intenta de nuevo más tarde.")
    finally:
        await client.aclose()
