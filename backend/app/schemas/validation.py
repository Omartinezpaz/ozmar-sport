from pydantic import BaseModel, Field, validator
import re
from typing import Optional

class SecureBaseModel(BaseModel):
    """
    MODELO BASE SEGURO (Anti-Injection & Over-posting)
    Configurado para rechazar campos extra no definidos en el esquema.
    """
    class Config:
        extra = "forbid" # Rechaza cualquier campo adicional (Prevent Over-posting)
        anystr_strip_whitespace = True # Limpia espacios automáticamente

class SanitizeMixin:
    @validator("*", pre=True)
    def sanitize_strings(cls, v):
        if isinstance(v, str):
            # 1. Eliminar tags HTML (Prevent XSS)
            v = re.sub(r'<[^>]*?>', '', v)
            # 2. Escapar caracteres básicos de SQL si es necesario
            # 3. Limitar longitud máxima de strings por defecto si no se especifica
        return v

class RegisterSchema(SecureBaseModel, SanitizeMixin):
    username: str = Field(..., min_length=3, max_length=50, pattern="^[a-zA-Z0-9_-]+$")
    email: str = Field(..., pattern=r"^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$")
    password: str = Field(..., min_length=8)

class PredictionAuditSchema(SecureBaseModel):
    match_id: int
    prediction: str = Field(..., max_length=100)
    confidence: float = Field(..., ge=0, le=100)
