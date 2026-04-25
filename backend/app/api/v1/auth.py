"""
Endpoints de Autenticación: Registro, Login y Perfil.
"""
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status, Request
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
try:
    import pyotp
    import qrcode
    HAS_2FA = True
except ImportError:
    HAS_2FA = False
import io
import base64

from app.database import get_db
from app.schemas.user import UserCreate, UserResponse, Token, TokenData, TOTPSetupResponse
from app.schemas.responses import ApiResponse
from app.models.user import User
from app.core.security import (
    get_password_hash, 
    verify_password, 
    create_access_token, 
    get_current_user,
    login_rate_limit
)
from app.core.redis import get_redis_client
from app.workers.email_tasks import send_welcome_task
from app.config import settings
import uuid
import json

router = APIRouter(tags=["Auth"])

@router.post("/telegram-link-token")
async def create_telegram_link_token(payload: dict):
    """
    Genera un token temporal para vincular una cuenta de Telegram (Uso interno del Bot).
    """
    tid = payload.get("telegram_id")
    username = payload.get("username")
    
    if not tid:
        raise HTTPException(status_code=400, detail="telegram_id es requerido")
        
    token = str(uuid.uuid4())
    redis = await get_redis_client()
    
    # Guardar en Redis por 15 minutos
    data = {"telegram_id": tid, "username": username}
    await redis.setex(f"tg_link:{token}", 900, json.dumps(data))
    
    return {"token": token}

@router.post("/register", response_model=ApiResponse[UserResponse], status_code=status.HTTP_201_CREATED)
async def register_user(user_data: UserCreate, db: AsyncSession = Depends(get_db)):
    """Registra un nuevo usuario en el sistema."""
    # 1. Verificar unicidad
    email_exists = await db.execute(select(User).where(User.email == user_data.email))
    if email_exists.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Email ya registrado")
        
    username_exists = await db.execute(select(User).where(User.username == user_data.username))
    if username_exists.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Nombre de usuario ya existe")
        
    # 2. Crear usuario con contraseña hasheada
    db_user = User(
        **user_data.model_dump(exclude={"password"}),
        password_hash=get_password_hash(user_data.password)
    )
    db.add(db_user)
    await db.commit()
    await db.refresh(db_user)
    
    # 3. Enviar Bienvenida (Background Task) - Manejo defensivo si redis/celery no está
    try:
        send_welcome_task.delay(
            db_user.email, 
            f"{db_user.first_name} {db_user.last_name}".strip() or db_user.username
        )
    except Exception as e:
        import logging
        logging.warning(f"No se pudo encolar tarea de bienvenida: {e}")
        
    return ApiResponse(data=db_user)

def require_pro(user: User = Depends(get_current_user)):
    """Verifica que el usuario tenga suscripción pro o superior."""
    if user.role not in ["pro", "elite", "admin"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, 
            detail="Se requiere suscripción Pro o Elite para acceder a este recurso"
        )
    return user

    return user

def require_admin(user: User = Depends(get_current_user)):
    """Verifica que el usuario tenga rol de administrador."""
    if user.role not in ["admin", "superadmin"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, 
            detail="Se requiere acceso de administrador"
        )
    return user

def require_role(allowed_roles: List[str]):
    """Decorator factory para roles dinámicos."""
    def role_checker(user: User = Depends(get_current_user)):
        if user.role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN, 
                detail=f"Se requiere rol: {allowed_roles}"
            )
        return user
    return role_checker

def require_2fa(user: User = Depends(get_current_user)):
    """Verifica que el usuario (si es admin) tenga 2FA activo."""
    if user.role in ["admin", "superadmin"] and not user.totp_enabled:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Se requiere configuración de 2FA para acceder a estas funciones."
        )
    return user

@router.post("/login", response_model=Token)
async def login_for_access_token(
    request: Request,
    db: AsyncSession = Depends(get_db),
    _rate_limit = Depends(login_rate_limit)
):
    """Inicia sesión y devuelve un token JWT Bearer. Soporta tanto Form Data como JSON."""
    username = None
    password = None
    
    # 1. Intentar como JSON
    try:
        body = await request.json()
        if isinstance(body, dict):
            username = body.get("username") or body.get("email")
            password = body.get("password")
    except:
        pass

    # 2. Intentar como Form si no se encontró en JSON
    if not username or not password:
        try:
            form = await request.form()
            username = form.get("username") or username
            password = form.get("password") or password
        except:
            pass

    if not username or not password:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Se requiere username/email y password"
        )

    username = str(username).strip()
    password = str(password).strip()

    
    # Buscamos por email o username
    result = await db.execute(select(User).where((User.email == username) | (User.username == username)))
    user = result.scalar_one_or_none()
    
    if not user or not verify_password(password, user.password_hash):
        raise HTTPException(status_code=401, detail="Credenciales incorrectas")
        
    if not user.is_active:
        raise HTTPException(status_code=400, detail="Usuario desactivado")
        
    # Generar token
    access_token = create_access_token(
        data={"sub": user.username, "role": user.role, "user_id": user.id}
    )
    return {"access_token": access_token, "token_type": "bearer"}

# --- 2FA ENDPOINTS ---

@router.post("/2fa/setup", response_model=TOTPSetupResponse)
async def setup_2fa(user: User = Depends(require_admin), db: AsyncSession = Depends(get_db)):
    """Genera configuración TOTP para admin."""
    if user.totp_secret and user.totp_enabled:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, 
            detail="2FA ya está habilitado para esta cuenta."
        )
    
    if not HAS_2FA:
        raise HTTPException(
            status_code=status.HTTP_501_NOT_IMPLEMENTED,
            detail="La funcionalidad 2FA no está disponible (librerías faltantes)."
        )
    # Generar secret único
    secret = pyotp.random_base32()
    uri = pyotp.totp.TOTP(secret).provisioning_uri(
        name=user.email, issuer_name="OZMAR Sports Admin"
    )
    
    # Generar QR code
    qr = qrcode.QRCode(box_size=10)
    qr.add_data(uri)
    qr.make(fit=True)
    img = qr.make_image(fill_color="black", back_color="white")
    
    buffered = io.BytesIO()
    img.save(buffered, format="PNG")
    qr_data_url = f"data:image/png;base64,{base64.b64encode(buffered.getvalue()).decode()}"
    
    # Guardar secret (pero no habilitar hasta verificar)
    user.totp_secret = secret
    await db.commit()
    
    return TOTPSetupResponse(
        qr_code=qr_data_url,
        secret=secret,
        uri=uri
    )

@router.post("/2fa/verify")
async def verify_2fa(token: str, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    """Confirma y activa 2FA."""
    if not user.totp_secret:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, 
            detail="Primero debes configurar 2FA."
        )
    
    if not HAS_2FA:
        raise HTTPException(
            status_code=status.HTTP_501_NOT_IMPLEMENTED,
            detail="La funcionalidad 2FA no está disponible (librerías faltantes)."
        )
    totp = pyotp.TOTP(user.totp_secret)
    if not totp.verify(token):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, 
            detail="Código de verificación inválido."
        )
    
    user.totp_enabled = True
    await db.commit()
    
    return {"status": "enabled", "message": "✅ 2FA activado correctamente"}

@router.get("/me", response_model=ApiResponse[UserResponse])
async def get_current_user_profile(current_user: User = Depends(get_current_user)):
    """Obtiene el perfil del usuario autenticado."""
    return ApiResponse(data=current_user)

@router.get("/pro-data")
async def get_pro_exclusive_data(current_user: User = Depends(require_pro)):
    """Endpoint de ejemplo solo para usuarios Pro."""
    return {"message": f"Bienvenido al área VIP, {current_user.username}", "data": "Secreto industrial"}
