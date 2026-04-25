"""Generador de teclados interactivos para el Bot de Telegram"""
from telegram import InlineKeyboardButton, InlineKeyboardMarkup

def get_match_actions_keyboard(match_id: int):
    """Teclado para acciones sobre un partido específico"""
    keyboard = [
        [
            InlineKeyboardButton("📊 Ver Análisis IA", callback_data=f"match_analysis_{match_id}"),
            InlineKeyboardButton("🔔 Seguir", callback_data=f"match_follow_{match_id}")
        ],
        [
            InlineKeyboardButton("🎯 Mis Quinielas", callback_data=f"match_quiniela_{match_id}")
        ]
    ]
    return InlineKeyboardMarkup(keyboard)

def get_follow_team_keyboard(team_id: int, team_name: str):
    """Teclado para seguir a un equipo"""
    keyboard = [
        [
            InlineKeyboardButton(f"🔔 Seguir al {team_name}", callback_data=f"team_follow_{team_id}")
        ]
    ]
    return InlineKeyboardMarkup(keyboard)
