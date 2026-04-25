from datetime import datetime, timedelta
from typing import Optional
from functools import wraps

from jose import JWTError, jwt
from passlib.context import CryptContext
from fastapi import Depends, HTTPException, status, Request
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded

from app.config import settings
from app.database import get_db
from app.models.user import User
from app.core.redis import is_token_blacklisted, get_redis_client

# Configuración de Rate Limiting con fallback a memoria
try:
    storage_uri = settings.REDIS_URL
    # Si no es una URL de redis válida para limits, usamos memoria
    if not storage_uri.startswith(("redis://", "rediss://", "unix://")):
        storage_uri = "memory://"
        
    limiter = Limiter(
        key_func=get_remote_address,
        storage_uri=storage_uri,
        default_limits=["200 per minute"]
    )
except Exception as e:
    import logging
    logging.error(f"Error inicializando Limiter con {settings.REDIS_URL}: {e}. Usando memoria.")
    limiter = Limiter(
        key_func=get_remote_address,
        storage_uri="memory://",
        default_limits=["200 per minute"]
    )

def setup_rate_limiting(app):
    """Configura el manejador global de excedentes de límite."""
    app.state.limiter = limiter
    app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

async def login_rate_limit(request: Request):
    """Dependencia para limitar intentos de login."""
    try:
        redis = await get_redis_client()
        ip = get_remote_address(request)
        key = f"rate_limit:login:{ip}"
        
        count = await redis.incr(key)
        if count == 1:
            await redis.expire(key, 60)
        if count > 10: # Aumentado un poco para evitar bloqueos falsos durante pruebas
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail="Demasiados intentos de inicio de sesión. Intenta en 1 minuto."
            )
    except HTTPException:
        raise
    except Exception as e:
        # Si redis falla, permitimos el login pero logueamos el error
        import logging
        logging.error(f"Error en login_rate_limit (Redis): {e}")
    return True

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="api/v1/auth/login")

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    to_encode = data.copy()
    expire = datetime.utcnow() + (expires_delta or timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES))
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)

async def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: AsyncSession = Depends(get_db)
) -> User:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Credenciales inválidas o sesión expirada",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        username: Optional[str] = payload.get("sub")
        if username is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception

    # 1. Verificar si el token está en la lista negra (Redis)
    if await is_token_blacklisted(token):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="La sesión ha sido cerrada. Por favor inicia sesión de nuevo.",
        )

    result = await db.execute(select(User).where(User.username == username))
    user = result.scalar_one_or_none()
    


    if user is None or not user.is_active:
        raise credentials_exception
        
    return user

async def get_optional_user(
    token: Optional[str] = Depends(OAuth2PasswordBearer(tokenUrl="api/v1/auth/login", auto_error=False)),
    db: AsyncSession = Depends(get_db)
) -> Optional[User]:
    """Dependencia opcional para usuarios. No lanza 401 si no hay token."""
    if not token:
        return None
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        username: Optional[str] = payload.get("sub")
        if username is None:
            return None
            
        if await is_token_blacklisted(token):
            return None

        result = await db.execute(select(User).where(User.username == username))
        user = result.scalar_one_or_none()
        

            
        if user and user.is_active:
            return user
    except:
        pass
    return None
async def get_current_active_user(
    current_user: User = Depends(get_current_user)
) -> User:
    if not current_user.is_active:
        raise HTTPException(status_code=400, detail="Usuario inactivo")
    return current_user

async def require_admin_role(
    current_user: User = Depends(get_current_active_user)
) -> User:
    """Dependency para proteger rutas admin. Tu preferencia: roles explícitos."""
    if current_user.role != "admin":
        raise HTTPException(
            status_code=403, 
            detail="Acceso denegado: se requiere rol de administrador",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return current_user
