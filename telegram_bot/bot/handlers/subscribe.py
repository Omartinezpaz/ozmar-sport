"""Manejador de suscripciones y planes Premium"""
import logging
from telegram import Update, InlineKeyboardButton, InlineKeyboardMarkup
from telegram.ext import ContextTypes
from bot.services.api_client import BackendAPIClient
from bot.config import bot_config

logger = logging.getLogger(__name__)

async def subscribe(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Muestra los planes de suscripción disponibles."""
    await update.message.reply_text("💎 *DESBLOQUEA TODO EL PODER DE OZMAR SPORT* 💎", parse_mode="Markdown")
    
    client = BackendAPIClient(base_url=bot_config.API_BASE_URL)
    try:
        # Consultar planes desde el backend
        response = await client._client.get("/v1/payments/plans")
        response.raise_for_status()
        plans = response.json().get("data", [])
        
        if not plans:
            await update.message.reply_text("⏳ Los planes premium están en mantenimiento. Vuelve pronto.")
            return

        message = (
            "Escoge el plan que mejor se adapte a tu estilo de juego:\n\n"
        )
        
        keyboard = []
        for plan in plans:
            if plan['type'] == 'free': continue # No mostrar el free como opción de pago
            
            price_text = f"${plan['price']}/{plan['interval']}"
            message += f"🚀 *Plan {plan['name']}* ({price_text})\n"
            message += "• Alertas push ilimitadas\n"
            message += "• Análisis profundo de IA (Dixon-Coles)\n"
            message += "• Predicciones VIP con >85% confianza\n\n"
            
            keyboard.append([InlineKeyboardButton(f"💳 Suscribirse a {plan['name']} ({price_text})", callback_data=f"pay_plan_{plan['id']}")])
        
        reply_markup = InlineKeyboardMarkup(keyboard)
        await update.message.reply_text(message, parse_mode="Markdown", reply_markup=reply_markup)
        
    except Exception as e:
        logger.error(f"Error en comando /subscribe: {e}")
        await update.message.reply_text("❌ Error al obtener los planes. Por favor, intenta de nuevo.")
    finally:
        await client.aclose()

async def pay_callback_handler(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Genera el enlace de checkout para el plan seleccionado"""
    query = update.callback_query
    plan_id = int(query.data.split("_")[-1])
    
    await query.answer(text="🚀 Generando enlace de pago seguro...")
    
    # En un flujo real, necesitaríamos el token del usuario vinculado.
    # Por ahora, simulamos que el backend reconoce al usuario por su telegram_id 
    # o le pedimos que use el dashboard web.
    
    message = (
        "✅ *¡Excelente elección!*\n\n"
        "Para completar tu suscripción de forma segura, haz clic en el siguiente botón. "
        "Serás redirigido a la pasarela oficial de Stripe:\n\n"
        "⚠️ _Recuerda tener tu sesión iniciada en la web._"
    )
    
    # Aquí deberíamos obtener una URL real del backend
    # POST /api/v1/payments/create-checkout {plan_id: ...}
    # Pero como es un callback asíncrono desde Telegram sin el Auth Token del usuario...
    # Lo ideal es redirigir al Dashboard Web filtrado por el plan
    
    checkout_url = f"{bot_config.FRONTEND_URL}/pricing?plan={plan_id}&telegram_id={query.from_user.id}"
    
    keyboard = [[InlineKeyboardButton("🔗 Ir a Checkout Seguro", url=checkout_url)]]
    await query.message.reply_text(message, parse_mode="Markdown", reply_markup=InlineKeyboardMarkup(keyboard))
