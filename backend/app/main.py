"""
Entrada principal de la API FastAPI.
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.api.v1.router import router as api_v1_router
from app.bot import bot, dp
try:
    from aiogram import types
    HAS_AIOGRAM = True
except ImportError:
    HAS_AIOGRAM = False
    types = None
import asyncio
import os

app = FastAPI(
    title=settings.APP_NAME,
    version="0.1.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# Configurar Rate Limiting
from app.core.security import setup_rate_limiting
setup_rate_limiting(app)

print(f"DEBUG: DATABASE_URL={settings.DATABASE_URL}")

# CORS para Next.js
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Middleware de Auditoría y Seguridad
from app.middleware.security import AuditLogMiddleware
from app.middleware.headers import SecurityHeadersMiddleware

app.add_middleware(SecurityHeadersMiddleware)
app.add_middleware(AuditLogMiddleware)

# Incluir rutas
app.include_router(api_v1_router, prefix="/api")

@app.get("/")
async def root():
    return {
        "message": f"Bienvenido a la API de {settings.APP_NAME}",
        "version": "0.1.0",
        "docs": "/docs",
        "health": "/health"
    }

from sqlalchemy import text
from app.database import get_db
from fastapi import Depends
from sqlalchemy.ext.asyncio import AsyncSession

@app.get("/health", tags=["🏥 Health"])
async def health_check(db: AsyncSession = Depends(get_db)):
    """Verifica el estado de salud de la API y sus servicios."""
    status = "ok"
    db_status = "healthy"
    
    try:
        # Intento de consulta simple
        await db.execute(text("SELECT 1"))
    except Exception as e:
        db_status = f"unhealthy: {str(e)}"
        status = "degraded"
        
    return {
        "status": status,
        "environment": settings.APP_ENV,
        "services": {
            "database": db_status,
            "telegram": "active" if settings.TELEGRAM_BOT_TOKEN != "PLACEHOLDER_TOKEN" else "not_configured",
            "ollama": "ready"  # Placeholder para chequeo real
        }
    }

@app.post("/telegram/webhook", include_in_schema=False)
async def telegram_webhook(update: dict):
    """
    Recibe actualizaciones de Telegram vía Webhook (aiogram v3).
    """
    if not HAS_AIOGRAM:
        return {"ok": False, "detail": "Telegram bot disabled (missing dependencies)"}
        
    try:
        tg_update = types.Update(**update)
        await dp.feed_update(bot, tg_update)
    except Exception as e:
        import logging
        logging.error(f"Error procesando webhook telegram: {e}")
    return {"ok": True}

@app.on_event("startup")
async def on_startup():
    """Configuración al iniciar el servidor."""
    # Configurar Webhook si tenemos URL de API y Token
    api_url = settings.API_URL
    if api_url and settings.TELEGRAM_BOT_TOKEN and settings.TELEGRAM_BOT_TOKEN != "PLACEHOLDER_TOKEN":
        webhook_url = f"{api_url}/telegram/webhook"
        try:
            await bot.set_webhook(webhook_url)
            print(f"✅ 🤖 Bot Webhook configurado en: {webhook_url}")
        except Exception as e:
            import logging
            logging.warning(f"⚠️ Telegram webhook failed to initialize: {e}")
            if os.getenv("APP_ENV") == "development":
                logging.info("💡 Skipping Telegram webhook in development mode.")
            else:
                logging.error("❌ Critical: Telegram webhook failed in production!")
    else:
        # En desarrollo podemos usar polling en un hilo separado si se desea, 
        # pero por simplicidad seguiremos con webhook preparado.
        print("⚠️ Bot Webhook no configurado (falta API_URL o Token válido)")
