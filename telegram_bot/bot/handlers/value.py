"""Manejador de apuestas de valor (Value Bets)"""
import logging
from telegram import Update, InlineKeyboardButton, InlineKeyboardMarkup
from telegram.ext import ContextTypes
from bot.services.api_client import BackendAPIClient
from bot.config import bot_config
from bot.utils.limiter import limit_bot_commands

logger = logging.getLogger(__name__)

@limit_bot_commands(endpoint="valor", limit=5)
async def valor(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Muestra las mejores oportunidades de valor del día."""
    telegram_id = update.effective_user.id
    
    await update.message.reply_text("🔍 *Buscando discrepancias en el mercado de cuotas...*", parse_mode="Markdown")
    
    client = BackendAPIClient(base_url=bot_config.API_BASE_URL)
    try:
        # En una fase real, el cliente tendría el método get_value_bets
        # Por ahora simulamos la llamada al nuevo endpoint
        response = await client._client.get("/v1/predictions/value-bets?min_ev=0.07")
        
        if response.status_code == 402:
            await update.message.reply_text(
                "🔒 *Función exclusiva PRO*\n\n"
                "Para ver las apuestas con valor matemático positivo (+EV), necesitas una suscripción activa.\n\n"
                "Usa `/subscribe` para desbloquear las 'Joyas del Día'.",
                parse_mode="Markdown"
            )
            return
            
        data = response.json().get("data", [])
        
        if not data:
            await update.message.reply_text("📉 *No se encontraron apuestas de valor claro en este momento.*")
            return

        message = "🟢 *OPORTUNIDADES DE VALOR DETECTADAS* 🟢\n"
        message += "━━━━━━━━━━━━━━━━━━━━\n\n"
        
        for bet in data[:5]: # Mostrar top 5
            emoji = "🔥" if bet['ev'] > 15 else "✨"
            message += (
                f"{emoji} *{bet['teams']}*\n"
                f"🏆 {bet['competition']}\n"
                f"🎯 Pick: `{bet['pick']}` @ *{bet['market_odds']}*\n"
                f"📈 Valor: `+{bet['ev']}%` (Conf: {bet['confidence']})\n\n"
            )
            
        message += "━━━━━━━━━━━━━━━━━━━━\n"
        message += "💡 _Recuerda: El valor apuesta por la probabilidad a largo plazo. Juega con responsabilidad._"
        
        await update.message.reply_text(message, parse_mode="Markdown")
        
    except Exception as e:
        logger.error(f"Error en comando /valor: {e}")
        await update.message.reply_text("❌ Error al calcular oportunidades. Intenta más tarde.")
    finally:
        await client.aclose()
