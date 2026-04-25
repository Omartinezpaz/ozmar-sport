# backend/app/schemas/user.py
"""
Esquemas Pydantic para validación de datos de Usuario.
Optimizado para Pydantic v2.
"""
from pydantic import BaseModel, EmailStr, ConfigDict
from typing import Optional
from datetime import datetime
import uuid

# --- Esquema Base (Campos compartidos) ---
class UserBase(BaseModel):
    email: EmailStr
    username: str
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    is_active: bool = True
    role: str = "free"

# --- Para Crear Usuario (Registro) ---
class UserCreate(UserBase):
    password: str  # En texto plano (se hasheará en el servicio)

# --- Para Actualizar Perfil ---
class UserUpdate(BaseModel):
    email: Optional[EmailStr] = None
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    full_name: Optional[str] = None  # Soporte para campo full_name si existe
    password: Optional[str] = None
    avatar_url: Optional[str] = None

# --- Respuesta de API (Datos que enviamos al frontend) ---
class UserResponse(UserBase):
    id: int
    uuid: uuid.UUID
    created_at: datetime
    current_plan: Optional[str] = "free"
    
    # Configuración Pydantic v2
    model_config = ConfigDict(from_attributes=True)

# --- Para Login (Token) ---
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None

# --- Para vinculación de Telegram ---
class TelegramLink(BaseModel):
    token: str
    telegram_id: Optional[int] = None
    username: Optional[str] = None
# --- Para 2FA ---
class TOTPSetupResponse(BaseModel):
    qr_code: str
    secret: str
    uri: str
