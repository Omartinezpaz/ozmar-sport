class MockBot:
    def __init__(self, *args, **kwargs): pass
    async def set_webhook(self, *args, **kwargs): pass
    async def send_message(self, *args, **kwargs): pass

class MockDispatcher:
    def __init__(self, *args, **kwargs): pass
    def message(self, *args, **kwargs):
        def decorator(f): return f
        return decorator
    def callback_query(self, *args, **kwargs):
        def decorator(f): return f
        return decorator
    async def feed_update(self, *args, **kwargs): pass

try:
    from aiogram.types import Message, InlineKeyboardMarkup, InlineKeyboardButton, CallbackQuery
    from aiogram.filters import Command
    from aiogram.utils.token import TokenValidationError
    HAS_AIOGRAM = True
except ImportError:
    HAS_AIOGRAM = False
    Bot = MockBot
    Dispatcher = MockDispatcher
    types = type('MockTypes', (), {'Update': MockBot})
    Message = MockBot
    InlineKeyboardMarkup = MockBot
    InlineKeyboardButton = MockBot
    Command = lambda x: x

from sqlalchemy import select, and_
from sqlalchemy.orm import joinedload
from app.database import async_session_maker
from app.models.user import User
from app.models.country import Country
from app.models.competition import Competition
from app.models.quiniela import Quiniela, QuinielaEntry
from app.models.team import Team
from app.models.world_cup import WorldCupPool
from app.config import settings

BOT_TOKEN = settings.TELEGRAM_BOT_TOKEN
FRONTEND_URL = settings.FRONTEND_URL
if "localhost" in FRONTEND_URL:
    FRONTEND_URL = "https://ozmarsports.com" # Fallback para Telegram que no acepta localhost

bot = None
dp = None

if HAS_AIOGRAM and BOT_TOKEN and ":" in BOT_TOKEN:
    try:
        bot = Bot(token=BOT_TOKEN)
        dp = Dispatcher()
    except Exception as e:
        import logging
        logging.warning(f"⚠️ Telegram Bot falló al iniciar: {e}. Usando MockBot.")
        bot = MockBot()
        dp = MockDispatcher()
else:
    bot = MockBot()
    dp = MockDispatcher()

@dp.message(Command("start"))
async def cmd_start(message: Message):
    """
    Maneja el comando /start. Si incluye un token, vincula la cuenta.
    """
    if message.text and "link_" in message.text:
        token = message.text.split("link_")[1]
        async with async_session_maker() as db:
            # Buscamos al usuario por el token en sus preferencias usando JSON queries de Postgres
            stmt = select(User).where(User.telegram_prefs["link_token"].astext == token)
            result = await db.execute(stmt)
            target_user = result.scalar_one_or_none()
            
            if target_user:
                # Comprobamos si el telegram_id ya está en uso
                id_exists = await db.execute(select(User).where(User.telegram_id == message.from_user.id))
                if id_exists.scalar_one_or_none():
                     await message.answer("⚠️ Este ID de Telegram ya está vinculado a otra cuenta.")
                     return

                target_user.telegram_id = message.from_user.id
                # Update JSON prefs
                new_prefs = (target_user.telegram_prefs or {}).copy()
                new_prefs["link_token"] = None
                target_user.telegram_prefs = new_prefs
                
                # Asegurar que tiene preferencias de notificación creadas
                from app.models.notification import UserNotificationPref
                pref_stmt = select(UserNotificationPref).where(UserNotificationPref.user_id == target_user.id)
                pref_result = await db.execute(pref_stmt)
                prefs = pref_result.scalar_one_or_none()
                
                if not prefs:
                    prefs = UserNotificationPref(
                        user_id=target_user.id,
                        telegram_enabled=True,
                        pick_alerts=True
                    )
                    db.add(prefs)
                else:
                    prefs.telegram_enabled = True
                    prefs.pick_alerts = True
                
                db.add(target_user)
                await db.commit()
                await message.answer("✅ Cuenta vinculada correctamente. Ya eres parte de la Élite de OZMAR Sports.")
            else:
                await message.answer("❌ Token inválido o expirado. Genera uno nuevo en tu Dashboard.")
    else:
        kb = InlineKeyboardMarkup(inline_keyboard=[[
            InlineKeyboardButton(text="🔗 Vincular Cuenta Web", url=f"{FRONTEND_URL}/dashboard/mis-quinielas")
        ]])
        await message.answer(
            "👋 ¡Bienvenido a **OZMAR Sports Bot**!\n\n"
            "Soy tu asistente para recibir alertas de trading deportivo en tiempo real y gestionar tus participaciones.\n\n"
            "Para comenzar, vincula tu cuenta usando el botón de abajo.",
            reply_markup=kb,
            parse_mode="Markdown"
        )

@dp.message(Command("alertas"))
async def cmd_alertas(message: Message):
    """Activa o desactiva alertas directamente desde Telegram."""
    async with async_session_maker() as db:
        result = await db.execute(select(User).where(User.telegram_id == message.from_user.id))
        user = result.scalar_one_or_none()
        
        if not user:
            await message.answer("⚠️ No tienes una cuenta vinculada. Usa /start para comenzar.")
            return
            
        current = user.telegram_prefs.get("alerts", True)
        new_prefs = user.telegram_prefs.copy()
        new_prefs["alerts"] = not current
        user.telegram_prefs = new_prefs
        
        db.add(user)
        await db.commit()
        
        status = "ACTIVADAS ✅" if not current else "DESACTIVADAS 🔇"
        await message.answer(f"🔔 Alertas {status}")

@dp.message(Command("picks"))
async def cmd_picks(message: Message):
    """Envía link directo a la sección de picks."""
    kb = InlineKeyboardMarkup(inline_keyboard=[[
        InlineKeyboardButton(text="📊 Panel de Picks VIP", url=f"{FRONTEND_URL}/dashboard/picks")
    ]])
    await message.answer("🚀 Accede al análisis en tiempo real en la Bóveda de Picks.", reply_markup=kb)

@dp.message(Command("perfil"))
async def cmd_perfil(message: Message):
    """Muestra los datos vinculados del usuario."""
    print(f"DEBUG: Checking profile for telegram_id={message.from_user.id}")
    async with async_session_maker() as db:
        result = await db.execute(select(User).where(User.telegram_id == message.from_user.id))
        user = result.scalar_one_or_none()
        
        if not user:
            print(f"DEBUG: User not found for telegram_id={message.from_user.id}")
            await message.answer("⚠️ No tienes una cuenta vinculada. Usa /start para comenzar.")
            return
            
        tier = (user.subscription_tier or user.role or "free").upper()
        status_emoji = "👑" if tier in ["ELITE", "PRO", "ADMIN"] else "👤"
        
        msg = (
            f"{status_emoji} **TU PERFIL OZMAR SPORTS**\n\n"
            f"📧 **Email:** `{user.email}`\n"
            f"🏆 **Plan:** {tier}\n"
            f"📅 **Miembro desde:** {user.created_at.strftime('%d/%m/%Y')}\n\n"
            f"🔔 **Alertas:** {'ACTIVADAS ✅' if user.telegram_prefs.get('alerts', True) else 'DESACTIVADAS 🔇'}\n"
            f"📊 **Rating:** {user.rating:.1f} pts\n\n"
            f"📍 Gestiona tu suscripción en: {FRONTEND_URL}/dashboard/settings"
        )
        await message.answer(msg, parse_mode="Markdown")

@dp.message(Command("test_alerta"))
async def cmd_test_alerta(message: Message):
    """Envía una alerta de prueba al usuario (Solo Admin/Elite)."""
    async with async_session_maker() as db:
        result = await db.execute(select(User).where(User.telegram_id == message.from_user.id))
        user = result.scalar_one_or_none()
        
        if not user or user.role not in ["admin", "elite"]:
            await message.answer("❌ No tienes permisos para ejecutar pruebas.")
            return

        from app.services.notification_service import NotificationService
        mock_bet = {
            "match_id": 0,
            "teams": "Real Madrid vs Manchester City",
            "competition": "Champions League",
            "scheduled_at": "Mañana 21:00",
            "pick": "Gana Real Madrid",
            "market_odds": 2.45,
            "model_prob": 48.5,
            "ev": 18.8
        }
        
        await message.answer("🧪 Generando alerta de prueba Dixon-Coles...")
        # Nota: Esto enviará la alerta a TODOS los usuarios Pro/Elite. 
        # Como estamos en desarrollo y solo tú estás vinculado, es seguro.
        count = await NotificationService.send_value_bet_alert(mock_bet)
        await message.answer(f"✅ Alerta enviada a {count} usuarios elegibles.")

@dp.message(Command("quiniela"))
async def cmd_quiniela(message: Message):
    """Muestra las quinielas activas y la participación del usuario."""
    async with async_session_maker() as db:
        user = (await db.execute(select(User).where(User.telegram_id == message.from_user.id))).scalar_one_or_none()
        if not user:
            await message.answer("⚠️ Vincula tu cuenta con /start para ver tus quinielas.")
            return

        # Buscar quinielas abiertas
        q_stmt = select(Quiniela).where(Quiniela.status == "open").order_by(Quiniela.start_date.asc()).limit(5)
        quinielas = (await db.execute(q_stmt)).scalars().all()

        if not quinielas:
            await message.answer("ℹ️ No hay quinielas abiertas en este momento. ¡Vuelve pronto!")
            return

        msg = "🏆 **QUINIELAS ACTIVAS**\n\n"
        buttons = []
        for q in quinielas:
            # Verificar si el usuario ya participa
            e_stmt = select(QuinielaEntry).where(and_(QuinielaEntry.quiniela_id == q.id, QuinielaEntry.user_id == user.id))
            entry = (await db.execute(e_stmt)).scalar_one_or_none()
            
            status_char = "✅" if entry else "🆕"
            msg += f"{status_char} **{q.name}** (Semana {q.season_week})\n"
            msg += f"💰 Pozo: ${q.prize_pool}\n\n"
            
            buttons.append([InlineKeyboardButton(text=f"Ir a {q.name}", url=f"{FRONTEND_URL}/dashboard/mis-quinielas")])

        msg += "🎯 _Participa desde la web para asegurar tus pronósticos._"
        kb = InlineKeyboardMarkup(inline_keyboard=buttons)
        await message.answer(msg, reply_markup=kb, parse_mode="Markdown")

@dp.message(Command("mundial"))
async def cmd_mundial(message: Message):
    """Sección especial para el Mundial 2026."""
    msg = (
        "🌍 **ROAD TO 2026: COPA DEL MUNDO**\n\n"
        "Prepárate para el evento más grande de la historia. En OZMAR Sports ya estamos listos:\n\n"
        "✅ **Simulador de Grupos:** Proyecta quiénes pasan a 16vos.\n"
        "✅ **Bracket Challenge:** Arma tu camino a la final.\n"
        "✅ **Análisis IA:** Datos históricos y ELO actualizados de las 48 selecciones.\n\n"
        "¿Quieres ver cómo va tu pool del mundial?"
    )
    kb = InlineKeyboardMarkup(inline_keyboard=[
        [InlineKeyboardButton(text="🏆 Mi Bracket / Pools", url=f"{FRONTEND_URL}/mundial")],
        [InlineKeyboardButton(text="📊 Análisis de Grupos", url=f"{FRONTEND_URL}/mundial/grupos")]
    ])
    await message.answer(msg, reply_markup=kb, parse_mode="Markdown")

@dp.message(Command("equipo"))
async def cmd_equipo(message: Message):
    """Muestra estadísticas del equipo favorito del usuario."""
    async with async_session_maker() as db:
        stmt = select(User).options(joinedload(User.favorite_team)).where(User.telegram_id == message.from_user.id)
        user = (await db.execute(stmt)).scalar_one_or_none()
        
        if not user:
            await message.answer("⚠️ Vincula tu cuenta con /start primero.")
            return
            
        if not user.favorite_team:
            kb = InlineKeyboardMarkup(inline_keyboard=[[
                InlineKeyboardButton(text="⚙️ Configurar Equipo", url=f"{FRONTEND_URL}/dashboard/settings")
            ]])
            await message.answer(
                "❤️ **Aún no tienes un equipo favorito configurado.**\n\n"
                "Configúralo en la web para recibir alertas personalizadas de sus partidos y goles.",
                reply_markup=kb,
                parse_mode="Markdown"
            )
            return
            
        team = user.favorite_team
        msg = (
            f"🛡️ **{team.name.upper()}**\n\n"
            f"📈 **ELO Rating:** {team.elo_rating:.0f}\n"
            f"🏟️ **Estadio:** {team.stadium or 'N/A'}\n"
            f"📍 **País:** {team.country.name if team.country else 'N/A'}\n\n"
            f"🚀 [Ver ficha completa y plantilla]({FRONTEND_URL}/equipos/{team.slug})"
        )
        await message.answer(msg, parse_mode="Markdown")

@dp.message(Command("suscripcion"))
async def cmd_suscripcion(message: Message):
    """Muestra el estado de la suscripción y opciones de upgrade."""
    async with async_session_maker() as db:
        user = (await db.execute(select(User).where(User.telegram_id == message.from_user.id))).scalar_one_or_none()
        if not user:
            await message.answer("⚠️ Vincula tu cuenta con /start para ver tu plan.")
            return
            
        tier = (user.subscription_tier or "free").upper()
        
        if tier == "ELITE":
            msg = "👑 **PLAN ELITE ACTIVO**\n\nDisfrutas de todas las ventajas: Análisis XGBoost completo, alertas en tiempo real y sin publicidad."
        elif tier == "PRO":
            msg = "⚡ **PLAN PRO ACTIVO**\n\nTienes acceso a picks de valor y alertas avanzadas. ¡Sigue así!"
        else:
            msg = "👤 **PLAN FREE**\n\nEstás usando la versión básica. Pásate a Pro o Elite para desbloquear el radar de valor y las narrativas de IA."
            
        kb = InlineKeyboardMarkup(inline_keyboard=[[
            InlineKeyboardButton(text="💎 Ver Planes / Upgrade", url=f"{FRONTEND_URL}/dashboard/billing")
        ]])
        
        await message.answer(msg, reply_markup=kb, parse_mode="Markdown")

# ── Menús de Configuración ──────────────────────────────────────────────────

def get_config_kb(prefs: dict):
    """Genera el teclado principal de configuración."""
    digest = "ON ✅" if prefs.get("daily_digest", True) else "OFF 🔇"
    goals = "ON ✅" if prefs.get("live_goals", True) else "OFF 🔇"
    eff = prefs.get("min_efficiency", 70)
    
    n_leagues = len(prefs.get("leagues", []))
    n_cups = len(prefs.get("cups", []))
    
    return InlineKeyboardMarkup(inline_keyboard=[
        [InlineKeyboardButton(text=f"🔔 Alertas: {alerts}", callback_query_data="toggle_alerts")],
        [InlineKeyboardButton(text=f"📅 Resumen Diario: {digest}", callback_query_data="toggle_digest")],
        [InlineKeyboardButton(text=f"⚽ Goles en Vivo: {goals}", callback_query_data="toggle_goals")],
        [InlineKeyboardButton(text=f"🌍 Seleccionar Países (Ligas): {n_leagues}", callback_query_data="menu_countries")],
        [InlineKeyboardButton(text=f"🏆 Seleccionar Copas: {n_cups}", callback_query_data="menu_cups")],
        [InlineKeyboardButton(text=f"🎯 Eficiencia Mín: {eff}%", callback_query_data="menu_eff")],
        [InlineKeyboardButton(text="✅ Guardar y Salir", callback_query_data="close_config")]
    ])

@dp.message(Command("configurar"))
async def cmd_configurar(message: Message):
    """Abre el panel de configuración de notificaciones."""
    async with async_session_maker() as db:
        result = await db.execute(select(User).where(User.telegram_id == message.from_user.id))
        user = result.scalar_one_or_none()
        
        if not user:
            await message.answer("⚠️ No tienes una cuenta vinculada. Usa /start para comenzar.")
            return
            
        from app.models.notification import UserNotificationPref
        stmt = select(UserNotificationPref).where(UserNotificationPref.user_id == user.id)
        prefs_model = (await db.execute(stmt)).scalar_one_or_none()
        
        prefs = (user.telegram_prefs or {}).copy()
        if prefs_model:
            prefs["daily_digest"] = prefs_model.daily_digest
            prefs["live_goals"] = prefs_model.goal_alerts
        else:
            prefs["daily_digest"] = True # Default
            prefs["live_goals"] = True
            
        await message.answer(
            "⚙️ **CONFIGURACIÓN DE ALERTAS**\n\n"
            "Personaliza qué notificaciones deseas recibir para no saturar tu chat.",
            reply_markup=get_config_kb(prefs),
            parse_mode="Markdown"
        )

@dp.callback_query(lambda c: c.data == "toggle_alerts")
async def toggle_alerts_cb(callback: CallbackQuery):
    async with async_session_maker() as db:
        user = (await db.execute(select(User).where(User.telegram_id == callback.from_user.id))).scalar_one_or_none()
        if user:
            prefs = (user.telegram_prefs or {}).copy()
            prefs["alerts"] = not prefs.get("alerts", True)
            user.telegram_prefs = prefs
            await db.commit()
            await callback.message.edit_reply_markup(reply_markup=get_config_kb(prefs))
            await callback.answer("Preferencia actualizada")

@dp.callback_query(lambda c: c.data == "toggle_digest")
async def toggle_digest_cb(callback: CallbackQuery):
    async with async_session_maker() as db:
        from app.models.notification import UserNotificationPref
        user_stmt = select(User).where(User.telegram_id == callback.from_user.id)
        user = (await db.execute(user_stmt)).scalar_one_or_none()
        if user:
            # Sync with UserNotificationPref
            stmt = select(UserNotificationPref).where(UserNotificationPref.user_id == user.id)
            prefs_model = (await db.execute(stmt)).scalar_one_or_none()
            
            if not prefs_model:
                prefs_model = UserNotificationPref(user_id=user.id)
                db.add(prefs_model)
            
            current = prefs_model.daily_digest
            prefs_model.daily_digest = not current
            
            # Also update telegram_prefs for the UI consistency in get_config_kb
            t_prefs = (user.telegram_prefs or {}).copy()
            t_prefs["daily_digest"] = prefs_model.daily_digest
            user.telegram_prefs = t_prefs
            
            await db.commit()
            await callback.message.edit_reply_markup(reply_markup=get_config_kb(t_prefs))
            await callback.answer(f"Resumen Diario {'Activado' if not current else 'Desactivado'}")
            
@dp.callback_query(lambda c: c.data == "toggle_goals")
async def toggle_goals_cb(callback: CallbackQuery):
    async with async_session_maker() as db:
        from app.models.notification import UserNotificationPref
        user_stmt = select(User).where(User.telegram_id == callback.from_user.id)
        user = (await db.execute(user_stmt)).scalar_one_or_none()
        if user:
            stmt = select(UserNotificationPref).where(UserNotificationPref.user_id == user.id)
            prefs_model = (await db.execute(stmt)).scalar_one_or_none()
            
            if not prefs_model:
                prefs_model = UserNotificationPref(user_id=user.id)
                db.add(prefs_model)
            
            current = prefs_model.goal_alerts
            prefs_model.goal_alerts = not current
            
            # Sync with telegram_prefs for UI
            t_prefs = (user.telegram_prefs or {}).copy()
            t_prefs["live_goals"] = prefs_model.goal_alerts
            user.telegram_prefs = t_prefs
            
            await db.commit()
            await callback.message.edit_reply_markup(reply_markup=get_config_kb(t_prefs))
            await callback.answer(f"Alertas de Goles {'Activadas' if not current else 'Desactivadas'}")

@dp.callback_query(lambda c: c.data == "menu_eff")
async def menu_eff_cb(callback: CallbackQuery):
    # Opciones de eficiencia más granulares
    options = [50, 60, 70, 75, 80, 85, 90, 95]
    buttons = []
    for i in range(0, len(options), 4):
        row = [InlineKeyboardButton(text=f"{opt}%", callback_query_data=f"set_eff_{opt}") for opt in options[i:i+4]]
        buttons.append(row)
    
    buttons.append([InlineKeyboardButton(text="⬅️ Volver", callback_query_data="main_menu")])
    kb = InlineKeyboardMarkup(inline_keyboard=buttons)
    await callback.message.edit_text("🎯 **Selecciona la eficiencia mínima del modelo:**\n(Solo recibirás alertas con probabilidad mayor a este valor)", reply_markup=kb, parse_mode="Markdown")

@dp.callback_query(lambda c: c.data.startswith("set_eff_"))
async def set_eff_cb(callback: CallbackQuery):
    eff = int(callback.data.split("_")[2])
    async with async_session_maker() as db:
        user = (await db.execute(select(User).where(User.telegram_id == callback.from_user.id))).scalar_one_or_none()
        if user:
            prefs = (user.telegram_prefs or {}).copy()
            prefs["min_efficiency"] = eff
            user.telegram_prefs = prefs
            await db.commit()
            await callback.message.edit_text("⚙️ **CONFIGURACIÓN DE ALERTAS**", reply_markup=get_config_kb(prefs), parse_mode="Markdown")
            await callback.answer(f"Eficiencia fijada en {eff}%")

@dp.callback_query(lambda c: c.data == "main_menu")
async def main_menu_cb(callback: CallbackQuery):
    async with async_session_maker() as db:
        user = (await db.execute(select(User).where(User.telegram_id == callback.from_user.id))).scalar_one_or_none()
        if user:
            await callback.message.edit_text("⚙️ **CONFIGURACIÓN DE ALERTAS**", reply_markup=get_config_kb(user.telegram_prefs or {}), parse_mode="Markdown")

@dp.callback_query(lambda c: c.data == "menu_countries")
async def menu_countries_cb(callback: CallbackQuery):
    async with async_session_maker() as db:
        # Obtener países que tienen competiciones activas tipo 'league'
        stmt = select(Country).join(Competition).where(Competition.type == 'league').where(Competition.is_active == True).distinct().order_by(Country.name)
        res = await db.execute(stmt)
        countries = res.scalars().all()
        
        user = (await db.execute(select(User).where(User.telegram_id == callback.from_user.id))).scalar_one_or_none()
        selected_leagues = (user.telegram_prefs or {}).get("leagues", [])
        
        buttons = []
        for country in countries:
            # Para cada país, obtener sus ligas
            l_stmt = select(Competition.id).where(Competition.country_id == country.id).where(Competition.type == 'league')
            l_res = await db.execute(l_stmt)
            country_league_ids = l_res.scalars().all()
            
            # Un país está "seleccionado" si todas sus ligas están en la lista (o al menos una)
            # Para seguir la instrucción de "selección por nombre de país", si seleccionamos el país, seleccionamos todas sus ligas.
            is_any_selected = any(lid in selected_leagues for lid in country_league_ids)
            prefix = "✅ " if is_any_selected else "⬜ "
            
            buttons.append([InlineKeyboardButton(text=f"{prefix}{country.name}", callback_query_data=f"toggle_country_leagues_{country.id}")])
        
        buttons.append([
            InlineKeyboardButton(text="✅ Todas", callback_query_data="all_leagues"),
            InlineKeyboardButton(text="❌ Ninguna", callback_query_data="clear_leagues")
        ])
        buttons.append([InlineKeyboardButton(text="⬅️ Volver", callback_query_data="main_menu")])
        kb = InlineKeyboardMarkup(inline_keyboard=buttons)
        await callback.message.edit_text("🌍 **Selecciona los Países que deseas seguir:**\n(Las ligas se filtran por el país seleccionado)", reply_markup=kb, parse_mode="Markdown")

@dp.callback_query(lambda c: c.data.startswith("toggle_country_leagues_"))
async def toggle_country_leagues_cb(callback: CallbackQuery):
    country_id = int(callback.data.replace("toggle_country_leagues_", ""))
    async with async_session_maker() as db:
        user = (await db.execute(select(User).where(User.telegram_id == callback.from_user.id))).scalar_one_or_none()
        if user:
            # Obtener todas las ligas de este país
            l_stmt = select(Competition.id).where(Competition.country_id == country_id).where(Competition.type == 'league')
            l_res = await db.execute(l_stmt)
            country_league_ids = l_res.scalars().all()
            
            prefs = (user.telegram_prefs or {}).copy()
            selected = prefs.get("leagues", [])
            
            # Si alguna liga del país ya está seleccionada, las quitamos todas (toggle off)
            # De lo contrario, las añadimos todas (toggle on)
            is_any_selected = any(lid in selected for lid in country_league_ids)
            
            if is_any_selected:
                # Quitar todas las ligas de este país
                selected = [lid for lid in selected if lid not in country_league_ids]
            else:
                # Añadir todas las ligas de este país
                for lid in country_league_ids:
                    if lid not in selected:
                        selected.append(lid)
            
            prefs["leagues"] = selected
            user.telegram_prefs = prefs
            await db.commit()
            await menu_countries_cb(callback)

@dp.callback_query(lambda c: c.data == "all_leagues")
async def all_leagues_cb(callback: CallbackQuery):
    async with async_session_maker() as db:
        user = (await db.execute(select(User).where(User.telegram_id == callback.from_user.id))).scalar_one_or_none()
        if user:
            # Obtener todas las ligas activas
            stmt = select(Competition.id).where(Competition.type == 'league').where(Competition.is_active == True)
            res = await db.execute(stmt)
            all_ids = res.scalars().all()
            
            prefs = (user.telegram_prefs or {}).copy()
            prefs["leagues"] = list(all_ids)
            user.telegram_prefs = prefs
            await db.commit()
            await callback.answer("Todas las ligas seleccionadas")
            await menu_countries_cb(callback)

@dp.callback_query(lambda c: c.data == "clear_leagues")
async def clear_leagues_cb(callback: CallbackQuery):
    async with async_session_maker() as db:
        user = (await db.execute(select(User).where(User.telegram_id == callback.from_user.id))).scalar_one_or_none()
        if user:
            prefs = (user.telegram_prefs or {}).copy()
            prefs["leagues"] = []
            user.telegram_prefs = prefs
            await db.commit()
            await callback.answer("Selección de ligas limpiada")
            await menu_countries_cb(callback)

@dp.callback_query(lambda c: c.data == "all_countries")
async def all_countries_cb(callback: CallbackQuery):
    async with async_session_maker() as db:
        user = (await db.execute(select(User).where(User.telegram_id == callback.from_user.id))).scalar_one_or_none()
        if user:
            # Obtener todos los nombres de países con ligas activas
            stmt = select(Country.name).join(Competition).where(Competition.type == 'league').where(Competition.is_active == True).distinct()
            res = await db.execute(stmt)
            all_names = res.scalars().all()
            
            prefs = (user.telegram_prefs or {}).copy()
            prefs["countries"] = list(all_names)
            user.telegram_prefs = prefs
            await db.commit()
            await callback.answer("Todos los países seleccionados")
            await menu_countries_cb(callback)

@dp.callback_query(lambda c: c.data == "clear_countries")
async def clear_countries_cb(callback: CallbackQuery):
    async with async_session_maker() as db:
        user = (await db.execute(select(User).where(User.telegram_id == callback.from_user.id))).scalar_one_or_none()
        if user:
            prefs = (user.telegram_prefs or {}).copy()
            prefs["countries"] = []
            user.telegram_prefs = prefs
            await db.commit()
            await callback.answer("Selección de países limpiada")
            await menu_countries_cb(callback)

@dp.callback_query(lambda c: c.data == "menu_cups")
async def menu_cups_cb(callback: CallbackQuery):
    async with async_session_maker() as db:
        # Obtener competiciones tipo 'cup' activas
        stmt = select(Competition).where(Competition.type == 'cup').where(Competition.is_active == True).order_by(Competition.name)
        res = await db.execute(stmt)
        cups = res.scalars().all()
        
        user = (await db.execute(select(User).where(User.telegram_id == callback.from_user.id))).scalar_one_or_none()
        selected = (user.telegram_prefs or {}).get("cups", [])
        
        buttons = []
        for i in range(0, len(cups), 1): # De una en una porque los nombres de copas suelen ser largos
            cup = cups[i]
            prefix = "✅ " if cup.name in selected else ""
            buttons.append([InlineKeyboardButton(text=f"{prefix}{cup.name}", callback_query_data=f"toggle_cup_{cup.name}")])
        
        buttons.append([
            InlineKeyboardButton(text="✅ Seleccionar Todas", callback_query_data="all_cups"),
            InlineKeyboardButton(text="❌ Limpiar Todo", callback_query_data="clear_cups")
        ])
        buttons.append([InlineKeyboardButton(text="⬅️ Volver", callback_query_data="main_menu")])
        kb = InlineKeyboardMarkup(inline_keyboard=buttons)
        await callback.message.edit_text("🏆 **Selecciona las copas que deseas seguir:**\n(Strict Opt-in: Solo recibirás alertas de las seleccionadas)", reply_markup=kb, parse_mode="Markdown")

@dp.callback_query(lambda c: c.data.startswith("toggle_cup_"))
async def toggle_cup_cb(callback: CallbackQuery):
    cup_name = callback.data.replace("toggle_cup_", "")
    async with async_session_maker() as db:
        user = (await db.execute(select(User).where(User.telegram_id == callback.from_user.id))).scalar_one_or_none()
        if user:
            prefs = (user.telegram_prefs or {}).copy()
            selected = prefs.get("cups", [])
            if cup_name in selected:
                selected.remove(cup_name)
            else:
                selected.append(cup_name)
            prefs["cups"] = selected
            user.telegram_prefs = prefs
            await db.commit()
            await menu_cups_cb(callback)

@dp.callback_query(lambda c: c.data == "all_cups")
async def all_cups_cb(callback: CallbackQuery):
    async with async_session_maker() as db:
        user = (await db.execute(select(User).where(User.telegram_id == callback.from_user.id))).scalar_one_or_none()
        if user:
            # Obtener todos los nombres de copas activas
            stmt = select(Competition.name).where(Competition.type == 'cup').where(Competition.is_active == True)
            res = await db.execute(stmt)
            all_names = res.scalars().all()
            
            prefs = (user.telegram_prefs or {}).copy()
            prefs["cups"] = list(all_names)
            user.telegram_prefs = prefs
            await db.commit()
            await callback.answer("Todas las copas seleccionadas")
            await menu_cups_cb(callback)

@dp.callback_query(lambda c: c.data == "clear_cups")
async def clear_cups_cb(callback: CallbackQuery):
    async with async_session_maker() as db:
        user = (await db.execute(select(User).where(User.telegram_id == callback.from_user.id))).scalar_one_or_none()
        if user:
            prefs = (user.telegram_prefs or {}).copy()
            prefs["cups"] = []
            user.telegram_prefs = prefs
            await db.commit()
            await callback.answer("Selección de copas limpiada")
            await menu_cups_cb(callback)

@dp.callback_query(lambda c: c.data == "close_config")
async def close_config_cb(callback: CallbackQuery):
    await callback.message.delete()
    await callback.answer("✅ Configuración guardada")
    await callback.message.answer("✅ Configuración guardada. Recibirás alertas personalizadas a partir de ahora.")
