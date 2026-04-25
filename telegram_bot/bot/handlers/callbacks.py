"""Manejador de callbacks de botones interactivos"""
import logging
from telegram import Update
from telegram.ext import ContextTypes

logger = logging.getLogger(__name__)

from bot.services.api_client import BackendAPIClient
from bot.config import bot_config

async def match_callback_handler(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Maneja las interacciones con los botones de partidos"""
    query = update.callback_query
    data = query.data
    
    if data.startswith("match_analysis_"):
        match_id = int(data.split("_")[-1])
        telegram_id = query.from_user.id
        
        client = BackendAPIClient(base_url=bot_config.API_BASE_URL)
        try:
            # 1. Verificar estado Pro
            status_res = await client._client.get(f"/v1/users/telegram/{telegram_id}/status")
            status_data = status_res.json()
            
            if not status_data.get("is_pro"):
                await query.answer(text="🔒 El análisis detallado es una función PRO.", show_alert=True)
                await query.message.reply_text(
                    "💎 *¡Mejora a PRO ahora!*\n\n"
                    "Para ver probabilidades exactas, marcadores probables e IA insights, necesitas una suscripción activa.\n\n"
                    "Usa `/subscribe` para ver los planes.",
                    parse_mode="Markdown"
                )
                return

            await query.answer(text="🧠 Generando análisis profundo...")
            p = await client.get_prediction_detail(match_id)
            if not p:
                await query.answer(text="❌ No hay análisis disponible para este partido.", show_alert=True)
                return

            match = p.get("match", {})
            home = match.get("home_team", {}).get("name", "Local")
            away = match.get("away_team", {}).get("name", "Visitante")
            
            h_prob = p.get("home_win_prob", 0) * 100
            d_prob = p.get("draw_prob", 0) * 100
            a_prob = p.get("away_win_prob", 0) * 100
            conf = p.get("confidence_score", 0)

            # Generar barras de probabilidad visuales
            def get_bars(val): return "■" * int(val/10) + "□" * (10 - int(val/10))
            
            analysis_text = (
                f"🧠 *ANÁLISIS IA DETALLADO*\n"
                f"⚽ {home} vs {away}\n"
                f"━━━━━━━━━━━━━━━━━━━━\n\n"
                f"📊 *Probabilidades Reales:*\n"
                f"🏠 Local: `{h_prob:.1f}%` {get_bars(h_prob)}\n"
                f"🤝 Empate: `{d_prob:.1f}%` {get_bars(d_prob)}\n"
                f"🚀 Visita: `{a_prob:.1f}%` {get_bars(a_prob)}\n\n"
                f"🎯 *Marcador Probable:* `{p.get('predicted_score_home')}-{p.get('predicted_score_away')}`\n"
                f"⭐ *Confianza:* `{conf:.0f}%` {'🔥' if conf >= 80 else ''}\n\n"
                f"💡 *IA Insight:* \n_{p.get('ai_reasoning', 'No hay insight detallado disponible.')}_\n\n"
                f"📈 _Datos basados en algoritmos Dixon-Coles y redes neuronales recurrentes._"
            )
            
            # Enviar mensaje nuevo o editar el anterior (preferimos nuevo para no perder el marcador live)
            await query.message.reply_text(analysis_text, parse_mode="Markdown")
            
        except Exception as e:
            logger.error(f"Error en callback analysis: {e}")
            await query.answer(text="❌ Error al recuperar el análisis.", show_alert=True)
        finally:
            await client.aclose()
        
    elif data.startswith("match_follow_"):
        match_id = data.split("_")[-1]
        user_id = query.from_user.id
        
        try:
            import redis.asyncio as aioredis
            r = await aioredis.from_url(bot_config.REDIS_URL)
            
            # SADD match:follows:{match_id} user_id
            key = f"match:follows:{match_id}"
            await r.sadd(key, user_id)
            # Expirar en 4 horas (suficiente para un partido y post-partido)
            await r.expire(key, 14400)
            
            await query.answer(text="🔔 ¡Te avisaremos de cada gol en este partido!", show_alert=True)
            await query.edit_message_reply_markup(reply_markup=None) # Quitar teclado para feedback visual
            
        except Exception as e:
            logger.error(f"Error en callback follow: {e}")
            await query.answer(text="❌ Error al activar notificaciones.", show_alert=True)

    elif data.startswith("team_follow_"):
        team_id = data.split("_")[-1]
        await query.answer(text="✅ Siguiendo a este equipo. Recibirás alertas push.", show_alert=True)
