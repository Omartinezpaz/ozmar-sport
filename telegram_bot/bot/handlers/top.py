# telegram_bot/bot/handlers/top.py
import logging
from telegram import Update
from telegram.ext import ContextTypes
from bot.services.api_client import BackendAPIClient
from bot.config import bot_config

logger = logging.getLogger(__name__)

async def top(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Comando /top: Muestra las 3 mejores predicciones del día"""
    await update.message.reply_text("🔥 *Buscando los Top Picks de nuestra IA...*", parse_mode="Markdown")
    
    client = BackendAPIClient(base_url=bot_config.API_BASE_URL)
    try:
        predictions = await client.get_featured_predictions(limit=3, min_confidence=70.0)
        
        if not predictions:
            await update.message.reply_text(
                "🧊 *Por ahora no hay picks de alta confianza (70%+) disponibles.*\n"
                "Prueba con `/hoy` para ver todos los partidos.", 
                parse_mode="Markdown"
            )
            return
            
        header = "🔥 *TOP PICKS DE HOY* 🔥\n"
        header += "Estos son los partidos con mayor probabilidad de éxito según nuestra IA Ensemble.\n\n"
        
        await update.message.reply_text(header, parse_mode="Markdown")

        for p in predictions:
            match = p.get("match", {})
            home = match.get("home_team", {}).get("name", "Local")
            away = match.get("away_team", {}).get("name", "Visitante")
            league = match.get("competition", {}).get("name", "Liga")
            
            conf = p.get("confidence_score", 0)
            h_prob = p.get("home_win_prob", 0) * 100
            d_prob = p.get("draw_prob", 0) * 100
            a_prob = p.get("away_win_prob", 0) * 100
            
            # Formato de mensaje premium
            message = (
                f"🏆 *{league.upper()}*\n"
                f"⚽ {home} vs {away}\n"
                f"📊 *Confianza: {conf:.0f}%* {'🔥' if conf >= 85 else '⭐'}\n\n"
                f"🎯 *Predicción:* `{p.get('predicted_score_home')}-{p.get('predicted_score_away')}`\n"
                f"📈 Probabilidades: `{h_prob:.0f}%` | `{d_prob:.0f}%` | `{a_prob:.0f}%`\n"
            )
            
            analysis = p.get("ai_reasoning")
            if analysis:
                # Mostrar solo la primera oración o un resumen corto si es muy largo
                short_analysis = analysis.split(".")[0] + "."
                message += f"\n💡 *IA Insight:* _{short_analysis}_"

            await update.message.reply_text(message, parse_mode="Markdown")

    except Exception as e:
        logger.error(f"Error en comando /top: {e}")
        await update.message.reply_text("❌ *Error al obtener los Top Picks.*", parse_mode="Markdown")
    finally:
        await client.aclose()
