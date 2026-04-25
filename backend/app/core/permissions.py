from fastapi import Depends, HTTPException, status
from app.models.user import User
from app.core.security import get_current_user

def require_role(required_role: str):
    """Dependencia que verifica si el usuario tiene el rol requerido."""
    async def role_checker(current_user: User = Depends(get_current_user)):
        role_hierarchy = {"user": 1, "pro": 2, "admin": 3, "superadmin": 4}
        user_level = role_hierarchy.get(current_user.role, 0) if current_user.role else 1
        required_level = role_hierarchy.get(required_role, 0)
        
        if user_level < required_level:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Acceso denegado. Se requieren permisos de administrador."
            )
        return current_user
    return role_checker

# Atajos comunes
require_admin = require_role("admin")
require_pro = require_role("pro")
