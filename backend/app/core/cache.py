import json
import logging
import hashlib
from functools import wraps
from typing import Optional, Callable
import redis.asyncio as aioredis
from app.config import settings

_redis_client: Optional[aioredis.Redis] = None

async def get_redis_client() -> Optional[aioredis.Redis]:
    global _redis_client
    if _redis_client is None:
        if settings.REDIS_URL.startswith("redis://"):
            try:
                _redis_client = aioredis.from_url(settings.REDIS_URL, decode_responses=True)
            except Exception as e:
                logging.error(f"Error conectando a Redis para caché: {e}")
                return None
        else:
            return None
    return _redis_client

def cache_response(expire: int = 60):
    def decorator(func: Callable) -> Callable:
        @wraps(func)
        async def wrapper(*args, **kwargs):
            try:
                redis = await get_redis_client()
                key = f"ozmar:cache:{func.__name__}:{hashlib.md5(str(args+tuple(kwargs.items())).encode()).hexdigest()}"
                
                cached = await redis.get(key)
                if cached:
                    return json.loads(cached)
                
                result = await func(*args, **kwargs)
                await redis.setex(key, expire, json.dumps(result))
                return result
            except Exception:
                return await func(*args, **kwargs)
        return wrapper
    return decorator
