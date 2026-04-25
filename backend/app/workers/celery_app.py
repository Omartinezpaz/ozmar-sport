"""
Configuración de Celery + Beat para tareas en segundo plano.
Integrado con Redis (broker/backend) y FastAPI Async.
"""
import os
from celery import Celery
from celery.schedules import crontab
from app.config import settings

broker_url = settings.REDIS_URL
if not broker_url.startswith("redis://"):
    broker_url = "memory://"

celery_app = Celery(
    "ozmar_sport",
    broker=broker_url,
    backend=broker_url if broker_url.startswith("redis://") else None,
    include=[
        "app.workers.ingestion_tasks",
        "app.workers.prediction_tasks",
        "app.workers.settlement_tasks",
        "app.workers.telegram_tasks",
        "app.workers.quiniela_tasks",
        "app.workers.email_tasks",
        "app.workers.leaderboard_tasks",
        "app.workers.analytics_tasks",
        "app.workers.notification_tasks",
        "app.workers.value_bet_tasks",
        "app.tasks.audit_tasks"
    ]
)

# Configuración base
celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="UTC",
    enable_utc=True,
    task_track_started=True,
    worker_prefetch_multiplier=1,  # 1 tarea por worker (evita OOM en ingesta masiva)
    task_acks_late=True,           # Ack solo tras ejecución exitosa
    worker_max_tasks_per_child=1000, # Reinicia workers periódicamente para liberar memoria
)

# ==========================================
# CELERY BEAT SCHEDULE (Automatización)
# ==========================================
celery_app.conf.beat_schedule = {
    # 🔄 Marcadores en vivo
    "sync-live-scores": {
        "task": "app.workers.ingestion_tasks.sync_live_scores_task",
        "schedule": 120.0,  # Cada 2 minutos
    },
    # 📅 Calendario y partidos futuros
    "sync-fixtures": {
        "task": "app.workers.ingestion_tasks.sync_fixtures_task",
        "schedule": 1800.0, # Cada 30 minutos
    },
    # 📊 Clasificaciones
    "sync-standings": {
        "task": "app.workers.ingestion_tasks.sync_standings_task",
        "schedule": 900.0,  # Cada 15 minutos
    },
    # 👕 Alineaciones
    "sync-lineups": {
        "task": "app.workers.ingestion_tasks.sync_lineups_task",
        "schedule": 3600.0, # Cada 60 minutos
    },
    # 🤖 Predicciones diarias (IA)
    "generate-daily-predictions": {
        "task": "app.workers.prediction_tasks.generate_daily_predictions",
        "schedule": crontab(hour=6, minute=0),  # 06:00 UTC
    },
    # 📱 Digest diario Telegram
    "update-telegram-digest": {
        "task": "app.workers.prediction_tasks.send_telegram_digest",
        "schedule": crontab(hour=8, minute=0),  # 08:00 UTC
    },
    # 🔴 Radar de Value Bets (Alertas Pro)
    "scan-value-alerts": {
        "task": "app.workers.prediction_tasks.scan_value_bet_alerts",
        "schedule": 300.0, # Cada 5 minutos
    },
    # 🏆 Leaderboard Global Stats
    "refresh-leaderboard-stats": {
        "task": "app.workers.leaderboard_tasks.refresh_global_stats",
        "schedule": 900.0, # Cada 15 minutos
    },
    # 📈 Analytics Refresh
    "refresh-analytics-views": {
        "task": "app.workers.analytics_tasks.refresh_analytics_views",
        "schedule": 3600.0, # Cada 60 minutos
    },
    # 🔥 Radar de Value Bets (Elite)
    "scan-value-bets": {
        "task": "scan_for_value_bets",
        "schedule": 900.0, # Cada 15 minutos
    },
    "fetch-advanced-metrics": {
        "task": "app.workers.analytics_tasks.fetch_advanced_metrics",
        "schedule": 1800.0, # Cada 30 minutos
    },

    'audit-daily-predictions': {
        'task': 'app.tasks.audit_tasks.audit_daily_predictions',
        'schedule': crontab(hour=23, minute=30),
    },
    # 🧠 Re-entrenamiento Semanal (IA)
    "retrain-hybrid-model": {
        "task": "app.workers.prediction_tasks.retrain_hybrid_model",
        "schedule": crontab(day_of_week=0, hour=3, minute=0), # Domingo 03:00 UTC
    },
}
