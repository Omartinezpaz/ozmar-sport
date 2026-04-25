import json
import logging
import time
from datetime import datetime, timezone
from typing import Callable, List

from fastapi import Request, Response, status
from starlette.middleware.base import BaseHTTPMiddleware

logger = logging.getLogger(__name__)

class AuditLogMiddleware(BaseHTTPMiddleware):
    """
    Middleware que registra acciones sensibles para auditoría técnica y de seguridad.
    """
    
    # Endpoints que requieren seguimiento exhaustivo
    SENSITIVE_PATHS: List[str] = [
        "/api/v1/auth/login",
        "/api/v1/auth/register",
        "/api/v1/cms/",
        "/api/v1/quinielas/",
        "/api/v1/subscription/webhook"
    ]

    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        from app.core.redis import get_ip_reputation, record_violation
        
        client_ip = request.client.host if request.client else "unknown"
        
        # 🛡️ 1. Verificar Reputación (Pre-flight)
        if await get_ip_reputation(client_ip):
            logger.warning(f"🚫 BLOCKED_IP_ATTEMPT: {client_ip} tried to access {request.url.path}")
            return Response(
                content="Your IP is temporarily blocked due to multiple security violations.",
                status_code=status.HTTP_403_FORBIDDEN
            )

        # Medir tiempo de respuesta
        start_time = time.time()
        
        # Procesar petición
        response = await call_next(request)
        
        # Determinar si debemos loguear esta petición
        path = request.url.path
        is_sensitive = any(path.startswith(sp) for sp in self.SENSITIVE_PATHS)
        is_error = response.status_code >= 400
        
        if is_sensitive or is_error:
            duration = (time.time() - start_time) * 1000
            
            log_data = {
                "timestamp": datetime.now(timezone.utc).isoformat(),
                "method": request.method,
                "path": path,
                "status_code": response.status_code,
                "client_ip": request.client.host if request.client else "unknown",
                "user_agent": request.headers.get("user-agent", "Unknown"),
                "latency_ms": round(duration, 2)
            }
            
            # 🛡️ 2. Registrar Violaciones de Seguridad
            if response.status_code in [403, 429]:
                is_banned = await record_violation(client_ip)
                if is_banned:
                    logger.error(f"🚫 SECURITY_BAN: IP {client_ip} has been banned for 1 hour.")

            # Formatear log según severidad
            if response.status_code >= 500:
                logger.error(f"🔥 CRITICAL_AUDIT: {json.dumps(log_data)}")
            elif response.status_code >= 400:
                logger.warning(f"⚠️ SECURITY_AUDIT: {json.dumps(log_data)}")
            else:
                logger.info(f"✅ AUDIT: {json.dumps(log_data)}")
                
        return response
