import logging
from telegram import Update
from telegram.ext import ContextTypes
from bot.services.api_client import BackendAPIClient
from bot.config import bot_config
from bot.utils.limiter import limit_bot_commands

logger = logging.getLogger(__name__)

@limit_bot_commands(endpoint="hoy", limit=10)
async def hoy(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Comando /hoy: Muestra predicciones de partidos del día con formato premium"""
    await update.message.reply_text("⏳ *Consultando pronósticos premium para hoy...*", parse_mode="Markdown")
    
    client = BackendAPIClient(base_url=bot_config.API_BASE_URL)
    try:
        matches = await client.get_today_matches()
        
        if not matches:
            await update.message.reply_text("📭 *No hay partidos programados para hoy.*", parse_mode="Markdown")
            return
        
        # Agrupar por liga para mejor legibilidad
        by_league = {}
        for m in matches:
            league_name = m.get("competition", {}).get("name", "Otros")
            if league_name not in by_league:
                by_league[league_name] = []
            by_league[league_name].append(m)

        summary = "📅 *PARTIDOS Y PREDICCIONES - HOY*\n\n"
        
        for league, league_matches in by_league.items():
            summary += f"🏆 *{league.upper()}*\n"
            for m in league_matches:
                home = m.get("home_team", {}).get("name", "Local")
                away = m.get("away_team", {}).get("name", "Visitante")
                # Parsear hora (scheduled_at es ISO string)
                dt = m.get("scheduled_at")
                time_str = dt.split("T")[1][:5] if "T" in dt else "--:--"
                
                line = f"🕒 `{time_str}` {home} vs {away}\n"
                
                # Agregar predicción si existe
                pred = m.get("prediction")
                if pred:
                    h_prob = pred.get("home_win_prob", 0) * 100
                    d_prob = pred.get("draw_prob", 0) * 100
                    a_prob = pred.get("away_win_prob", 0) * 100
                    conf = pred.get("confidence_score", 0)
                    
                    # Badge de confianza
                    badge = "🔥 ALTA" if conf >= 75 else "⚖️ MEDIA" if conf >= 50 else "🧊 BAJA"
                    
                    line += (
                        f"   └ 🎯 IA: *{pred.get('predicted_score_home')}-{pred.get('predicted_score_away')}* "
                        f"({h_prob:.0f}%|{d_prob:.0f}%|{a_prob:.0f}%) "
                        f"[{badge}]\n"
                    )
                else:
                    line += "   └ ⏳ Predicción en proceso...\n"
                
                summary += line
            summary += "\n"

        # Telegram tiene límite de 4096 caracteres
        if len(summary) > 4000:
            summary = summary[:4000] + "... (lista truncada)"
            
        await update.message.reply_text(summary, parse_mode="Markdown")
            
    except Exception as e:
        logger.error(f"Error en comando /hoy: {e}")
        await update.message.reply_text("❌ *Error al conectar con el motor de IA.*", parse_mode="Markdown")
    finally:
        await client.aclose()

from bot.keyboards import get_match_actions_keyboard

@limit_bot_commands(endpoint="live", limit=10)
async def live(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Comando /live: Muestra marcadores en vivo con integración de IA"""
    await update.message.reply_text("⚡ *Sincronizando el pulso del fútbol en tiempo real...*", parse_mode="Markdown")
    
    client = BackendAPIClient(base_url=bot_config.API_BASE_URL)
    try:
        matches = await client.get_live_matches()
        
        if not matches:
            await update.message.reply_text("🔴 *No hay partidos en vivo en este momento.*", parse_mode="Markdown")
            return
            
        await update.message.reply_text("⚽ *PARTIDOS EN VIVO AHORA:*", parse_mode="Markdown")

        for m in matches:
            home = m.get("home_team", {}).get("name", "Local")
            away = m.get("away_team", {}).get("name", "Visitante")
            league = m.get("competition", {}).get("name", "Liga")
            
            score_h = m.get("score_home", 0)
            score_a = m.get("score_away", 0)
            minute = m.get("minute", "HT" if m.get("status") == "HT" else "?")
            
            # Formato de mensaje premium
            message = (
                f"🏆 *{league.upper()}*\n"
                f"🔴 `{minute}'` *{home} {score_h} - {score_a} {away}*\n"
            )
            
            # Agregar predicción si existe
            pred = m.get("prediction")
            if pred:
                conf = pred.get("confidence_score", 0)
                message += f"🎯 *IA Pick:* `{pred.get('predicted_score_home')}-{pred.get('predicted_score_away')}` (Conf: {conf:.0f}%)\n"
            
            await update.message.reply_text(
                message, 
                parse_mode="Markdown",
                reply_markup=get_match_actions_keyboard(m.get("id"))
            )
            
    except Exception as e:
        logger.error(f"Error en comando /live: {e}")
        await update.message.reply_text("❌ *Error al obtener marcadores en vivo.*", parse_mode="Markdown")
    finally:
        await client.aclose()
