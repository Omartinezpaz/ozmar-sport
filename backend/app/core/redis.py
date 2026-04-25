# backend/app/core/redis.py
import redis.asyncio as redis
from app.config import settings

# Cliente de Redis asíncrono con manejo de errores
_redis_client = None

try:
    if settings.REDIS_URL.startswith("redis://"):
        _redis_client = redis.from_url(settings.REDIS_URL, decode_responses=True)
    else:
        # Fallback para memory:// o URLs no válidas para redis-py
        import logging
        logging.warning(f"REDIS_URL '{settings.REDIS_URL}' no es una URL de Redis válida. Usando cliente nulo.")
except Exception as e:
    import logging
    logging.error(f"Error inicializando cliente Redis: {e}")

async def get_redis_client():
    """Retorna el cliente de Redis singleton."""
    return _redis_client

# Usar una versión segura para operaciones directas
redis_client = _redis_client

async def blacklist_token(token: str, expires_in: int):
    """
    Guarda un token en la lista negra por el tiempo restante de su vida útil.
    """
    if not redis_client:
        return
    await redis_client.setex(f"blacklist:{token}", expires_in, "true")

async def is_token_blacklisted(token: str) -> bool:
    """Verifica si un token ha sido invalidado."""
    if not redis_client:
        return False
    try:
        return await redis_client.exists(f"blacklist:{token}") > 0
    except Exception:
        return False

async def get_ip_reputation(ip: str) -> bool:
    """Retorna True si la IP está baneada."""
    if not redis_client:
        return False
    try:
        return await redis_client.exists(f"ip_ban:{ip}") > 0
    except Exception:
        return False

async def record_violation(ip: str):
    """Registra una violación de seguridad y banea si excede el límite."""
    if not redis_client:
        return False
    key = f"violations:{ip}"
    count = await redis_client.incr(key)
    if count == 1:
        await redis_client.expire(key, 300) # Ventana de 5 min
    
    if count > 15: # Límite de transgresiones
        await redis_client.setex(f"ip_ban:{ip}", 3600, "malicious") # Ban de 1 hora
        return True
    return False
