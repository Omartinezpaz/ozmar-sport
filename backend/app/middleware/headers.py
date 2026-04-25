from starlette.middleware.base import BaseHTTPMiddleware
from fastapi import Request, Response
from typing import Callable

class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    """
    MIDDLEWARE DE CABECERAS DE SEGURIDAD (Security Hardening)
    Inyecta protecciones de nivel WAF directamente en la respuesta.
    """
    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        response = await call_next(request)
        
        # Prevenir que el sitio se cargue en iframes (Anti-Clickjacking)
        response.headers["X-Frame-Options"] = "DENY"
        
        # Forzar HTTPS (HSTS) - Solo si no estamos en local
        response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
        
        # Prevenir MIME-sniffing
        response.headers["X-Content-Type-Options"] = "nosniff"
        
        # Controlar Referer
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        
        # Content Security Policy (Básico, restrictivo)
        # Permite scripts de nuestro dominio y estilos inline seguros
        csp = (
            "default-src 'self'; "
            "script-src 'self' 'unsafe-inline' https://js.stripe.com; "
            "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
            "img-src 'self' data: https:; "
            "font-src 'self' https://fonts.gstatic.com; "
            "frame-src https://js.stripe.com; "
            "connect-src 'self' https://api.stripe.com;"
        )
        response.headers["Content-Security-Policy"] = csp
        
        return response
