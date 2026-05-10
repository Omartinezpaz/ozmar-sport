"""Manejador de configuración de alertas de usuario interactivo"""
import logging
from telegram import Update, InlineKeyboardButton, InlineKeyboardMarkup
from telegram.ext import ContextTypes
from bot.utils.limiter import limit_bot_commands
from bot.services.api_client import api_client

logger = logging.getLogger(__name__)

# Prefijos para callbacks
PREFIX_MAIN = "prefs_main"
PREFIX_EFF = "prefs_eff"
PREFIX_COUNTRY = "prefs_country"
PREFIX_CUP = "prefs_cup"
PREFIX_TOGGLE_COUNTRY = "tgl_co_"
PREFIX_TOGGLE_CUP = "tgl_cu_"
PREFIX_SET_EFF = "set_eff_"

@limit_bot_commands(endpoint="alertas", limit=10)
async def alertas(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Punto de entrada para configurar alertas"""
    telegram_id = update.effective_user.id
    
    # Obtener preferencias actuales
    prefs = await api_client.get_telegram_prefs(telegram_id)
    if not prefs:
        await update.message.reply_text(
            "❌ No pudimos recuperar tus preferencias. Asegúrate de estar vinculado a la plataforma con `/start`."
        )
        return

    text, reply_markup = await render_main_menu(telegram_id, prefs)
    await update.message.reply_text(text, reply_markup=reply_markup, parse_mode="Markdown")

async def render_main_menu(telegram_id: int, prefs: dict):
    """Genera el menú principal de configuración"""
    eff = prefs.get("min_efficiency", 70)
    countries = prefs.get("countries", [])
    cups = prefs.get("cups", [])
    
    text = (
        "⚙️ *CONFIGURACIÓN DE ALERTAS 'SNIPER'* 🚨\n\n"
        "Personaliza tus notificaciones de valor en tiempo real.\n\n"
        f"🎯 *Efectividad mínima:* `{eff}%` o superior\n"
        f"🌍 *Ligas (Países):* `{len(countries)}` seleccionados\n"
        f"🏆 *Copas:* `{len(cups)}` seleccionadas\n\n"
        "_Solo recibirás alertas que cumplan con TODOS tus filtros._"
    )
    
    keyboard = [
        [InlineKeyboardButton(f"🎯 Ajustar Efectividad ({eff}%)", callback_data=PREFIX_EFF)],
        [
            InlineKeyboardButton("🌍 Seleccionar Ligas", callback_data=f"{PREFIX_COUNTRY}_0"),
            InlineKeyboardButton("🏆 Seleccionar Copas", callback_data=f"{PREFIX_CUP}_0")
        ],
        [InlineKeyboardButton("✅ Finalizar", callback_data="prefs_close")]
    ]
    
    return text, InlineKeyboardMarkup(keyboard)

async def render_efficiency_menu(current_eff: int):
    """Menú para seleccionar el umbral de eficiencia"""
    text = (
        "🎯 *UMBRAL DE EFECTIVIDAD*\n\n"
        "Selecciona el porcentaje mínimo de probabilidad (confianza) que debe tener un pick para que te enviemos una notificación.\n\n"
        "💡 _A mayor porcentaje, mayor precisión pero menor volumen de alertas._"
    )
    
    thresholds = [70, 75, 80, 85, 90, 95]
    keyboard = []
    
    # Crear filas de 2 botones
    for i in range(0, len(thresholds), 2):
        row = []
        for t in thresholds[i:i+2]:
            label = f"✅ {t}%" if t == current_eff else f"{t}%"
            row.append(InlineKeyboardButton(label, callback_data=f"{PREFIX_SET_EFF}{t}"))
        keyboard.append(row)
        
    keyboard.append([InlineKeyboardButton("⬅️ Volver", callback_data=PREFIX_MAIN)])
    
    return text, InlineKeyboardMarkup(keyboard)

async def render_catalog_menu(type: str, selected_items: list, page: int = 0):
    """Menú para seleccionar países o copas del catálogo"""
    catalog = await api_client.get_notification_catalog()
    items = catalog.get("countries" if type == "country" else "cups", [])
    
    title = "🌍 *SELECCIÓN DE LIGAS (PAÍSES)*" if type == "country" else "🏆 *SELECCIÓN DE COPAS*"
    callback_prefix = PREFIX_TOGGLE_COUNTRY if type == "country" else PREFIX_TOGGLE_CUP
    nav_prefix = PREFIX_COUNTRY if type == "country" else PREFIX_CUP
    
    if not items:
        return f"{title}\n\nNo hay elementos disponibles en el catálogo.", InlineKeyboardMarkup([[InlineKeyboardButton("⬅️ Volver", callback_data=PREFIX_MAIN)]])

    # Paginación (8 por página)
    per_page = 8
    total_pages = (len(items) - 1) // per_page + 1
    page = max(0, min(page, total_pages - 1))
    
    start_idx = page * per_page
    end_idx = start_idx + per_page
    current_items = items[start_idx:end_idx]
    
    text = (
        f"{title}\n"
        f"Página {page + 1} de {total_pages}\n\n"
        "Toca un elemento para activarlo/desactivarlo:"
    )
    
    keyboard = []
    for item in current_items:
        is_selected = item in selected_items
        label = f"✅ {item}" if is_selected else f"❌ {item}"
        keyboard.append([InlineKeyboardButton(label, callback_data=f"{callback_prefix}{item}_{page}")]) # Incluimos la página en el callback
    
    # Botones de navegación
    nav_row = []
    if page > 0:
        nav_row.append(InlineKeyboardButton("⬅️ Ant.", callback_data=f"{nav_prefix}_{page-1}"))
    if page < total_pages - 1:
        nav_row.append(InlineKeyboardButton("Sig. ➡️", callback_data=f"{nav_prefix}_{page+1}"))
    
    if nav_row:
        keyboard.append(nav_row)
        
    keyboard.append([InlineKeyboardButton("⬅️ Volver al Menú Principal", callback_data=PREFIX_MAIN)])
    
    return text, InlineKeyboardMarkup(keyboard)

async def prefs_callback_handler(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Maneja todas las interacciones de configuración de preferencias"""
    query = update.callback_query
    data = query.data
    telegram_id = query.from_user.id
    
    # Obtener preferencias actuales
    prefs = await api_client.get_telegram_prefs(telegram_id)
    if not prefs:
        await query.answer("❌ Error al recuperar preferencias.")
        return

    # 1. Navegación entre menús
    if data == PREFIX_MAIN:
        text, markup = await render_main_menu(telegram_id, prefs)
        await query.edit_message_text(text, reply_markup=markup, parse_mode="Markdown")
        
    elif data == PREFIX_EFF:
        text, markup = await render_efficiency_menu(prefs.get("min_efficiency", 70))
        await query.edit_message_text(text, reply_markup=markup, parse_mode="Markdown")
        
    elif data.startswith(f"{PREFIX_COUNTRY}_"):
        page = int(data.split("_")[-1])
        text, markup = await render_catalog_menu("country", prefs.get("countries", []), page)
        await query.edit_message_text(text, reply_markup=markup, parse_mode="Markdown")
        
    elif data.startswith(f"{PREFIX_CUP}_"):
        page = int(data.split("_")[-1])
        text, markup = await render_catalog_menu("cup", prefs.get("cups", []), page)
        await query.edit_message_text(text, reply_markup=markup, parse_mode="Markdown")
        
    # 2. Acciones de modificación
    elif data.startswith(PREFIX_SET_EFF):
        val = int(data.replace(PREFIX_SET_EFF, ""))
        prefs["min_efficiency"] = val
        if await api_client.update_telegram_prefs(telegram_id, prefs):
            text, markup = await render_efficiency_menu(val)
            await query.edit_message_text(text, reply_markup=markup, parse_mode="Markdown")
            await query.answer(f"🎯 Umbral fijado en {val}%")
        else:
            await query.answer("❌ Error al actualizar")

    elif data.startswith(PREFIX_TOGGLE_COUNTRY):
        # El formato es tgl_co_Nombre_Pagina
        parts = data.replace(PREFIX_TOGGLE_COUNTRY, "").split("_")
        country = parts[0]
        page = int(parts[1]) if len(parts) > 1 else 0
        
        countries = prefs.get("countries", [])
        if country in countries:
            countries.remove(country)
            msg = f"❌ {country} eliminado"
        else:
            countries.append(country)
            msg = f"✅ {country} añadido"
        
        prefs["countries"] = countries
        if await api_client.update_telegram_prefs(telegram_id, prefs):
            text, markup = await render_catalog_menu("country", countries, page) 
            await query.edit_message_text(text, reply_markup=markup, parse_mode="Markdown")
            await query.answer(msg)
        else:
            await query.answer("❌ Error al actualizar")

    elif data.startswith(PREFIX_TOGGLE_CUP):
        # El formato es tgl_cu_Nombre_Pagina
        parts = data.replace(PREFIX_TOGGLE_CUP, "").split("_")
        cup = parts[0]
        page = int(parts[1]) if len(parts) > 1 else 0
        
        cups = prefs.get("cups", [])
        if cup in cups:
            cups.remove(cup)
            msg = f"❌ {cup} eliminada"
        else:
            cups.append(cup)
            msg = f"✅ {cup} añadida"
        
        prefs["cups"] = cups
        if await api_client.update_telegram_prefs(telegram_id, prefs):
            text, markup = await render_catalog_menu("cup", cups, page)
            await query.edit_message_text(text, reply_markup=markup, parse_mode="Markdown")
            await query.answer(msg)
        else:
            await query.answer("❌ Error al actualizar")

    elif data == "prefs_close":
        await query.edit_message_text("✅ Configuración guardada. Recibirás alertas según tus filtros.")
        await query.answer()
