"""Manejador del comando /historial para transparencia pública"""
import logging
from telegram import Update
from telegram.ext import ContextTypes
from bot.services.api_client import api_client
from bot.utils.limiter import limit_bot_commands

logger = logging.getLogger(__name__)

@limit_bot_commands(endpoint="historial", limit=10)
async def historial(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Muestra el historial de rendimiento acumulado de los últimos 30 días."""
    telegram_id = update.effective_user.id
    
    try:
        data = await api_client.get_track_record_summary(telegram_id)
        if not data:
            await update.message.reply_text("⚠️ No hay suficientes datos para generar el historial en este momento.")
            return

        wr = data.get("win_rate")
        roi = data.get("roi_30d")
        streak = data.get("current_streak")
        total = data.get("total_picks")
        best = data.get("best_ev_pick")
        is_pro = data.get("is_pro", False)

        # Determinar emoji de tendencia
        trend_emoji = "📈" if roi >= 0 else "📉"
        roi_color = "🟢" if roi >= 10 else "🟡" if roi >= 0 else "🔴"

        msg = (
            f"📊 *TU HISTORIAL CON OZMAR SPORT*\n"
            f"━━━━━━━━━━━━━━━━━━━━\n\n"
            f"🎯 *Win Rate:* `{wr}%`\n"
            f"💰 *ROI 30d:* `{roi}%` {trend_emoji} {roi_color}\n"
            f"🔥 *Racha actual:* `{streak}` aciertos\n"
            f"🔢 *Total Picks:* `{total}`\n"
            f"⭐ *Top EV Pick:* `{best or 'N/A'}` ✅\n\n"
            f"━━━━━━━━━━━━━━━━━━━━\n"
        )

        if not is_pro:
            msg += (
                f"💡 _Estás viendo métricas básicas._\n"
                f"🚀 *Plan Pro:* Desbloquea historial completo, exportación CSV y análisis detallado por liga.\n\n"
                f"👉 /subscribe para subir de nivel."
            )
        else:
            msg += (
                f"✅ *AUDITORÍA EXPERT:* Datos completos verificados.\n"
                f"🔗 [Ver gráfico detallado en la Web](https://ozmar-sport.com/track-record)"
            )

        from telegram import InlineKeyboardButton, InlineKeyboardMarkup
        keyboard = InlineKeyboardMarkup([
            [InlineKeyboardButton("📈 Ver Gráfico Completo", url="https://ozmar-sport.com/track-record")],
            [InlineKeyboardButton("🔔 Activar Alertas", callback_data="settings_alerts")]
        ])

        await update.message.reply_text(msg, parse_mode="Markdown", reply_markup=keyboard)

    except Exception as e:
        logger.error(f"Error en /historial: {e}")
        await update.message.reply_text("❌ Error al conectar con el servidor central.")

