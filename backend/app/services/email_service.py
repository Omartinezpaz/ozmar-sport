import os
try:
    import resend
    from jinja2 import Environment, FileSystemLoader
    HAS_EMAIL_DEPS = True
except ImportError:
    HAS_EMAIL_DEPS = False

from typing import Dict, Any, Optional, List
from datetime import datetime
from app.config import settings

# Configuración Inicial
if HAS_EMAIL_DEPS:
    resend.api_key = settings.RESEND_API_KEY
    # Motor de Plantillas
    template_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), "templates", "emails")
    os.makedirs(template_dir, exist_ok=True)
    jinja_env = Environment(loader=FileSystemLoader(template_dir))

def send_email(to: str, subject: str, template_name: str, context: Dict[str, Any], tags: Optional[List[str]] = None):
    """
    Función base para enviar emails usando Resend y Jinja2.
    """
    try:
        # Añadir variables globales al contexto
        context.update({
            "frontend_url": settings.FRONTEND_URL,
            "year": datetime.utcnow().year,
            "unsub_url": f"{settings.FRONTEND_URL}/settings/notifications"
        })
        
        # Renderizar HTML
        template = jinja_env.get_template(f"{template_name}.html")
        html_content = template.render(context)
        
        params = {
            "from": f"OZMAR Sports <{settings.FROM_EMAIL}>",
            "to": [to],
            "subject": subject,
            "html": html_content,
            "tags": [{"name": "category", "value": t} for t in (tags or [])]
        }
        
        if not HAS_EMAIL_DEPS:
            print("⚠️ Dependencias de email no instaladas (resend/jinja2). El email no se enviará.")
            return None
            
        r = resend.Emails.send(params)
        return r.get("id")
    except Exception as e:
        print(f"❌ Error enviando email: {e}")
        return None

# --- HELPERS PARA CADA TIPO DE EMAIL ---

def send_welcome_email(user_email: str, user_name: str):
    return send_email(
        to=user_email,
        subject="🎉 ¡Bienvenido a la élite de OZMAR Sports!",
        template_name="welcome",
        context={"name": user_name},
        tags=["onboarding", "welcome"]
    )

def send_quiniela_reminder(user_email: str, user_name: str, quiniela: Dict):
    return send_email(
        to=user_email,
        subject=f"⏰ Tu quiniela '{quiniela['name']}' cierra pronto",
        template_name="quiniela_reminder",
        context={
            "name": user_name,
            "quiniela_name": quiniela['name'],
            "prize_pool": quiniela['prize_pool'],
            "deadline": quiniela['deadline']
        },
        tags=["retention", "quiniela"]
    )

def send_pick_alert(user_email: str, user_name: str, pick: Dict):
    return send_email(
        to=user_email,
        subject=f"🚨 Alerta +EV: {pick['match']}",
        template_name="pick_alert",
        context={
            "name": user_name,
            **pick
        },
        tags=["premium", "alerts"]
    )

def send_receipt_email(user_email: str, user_name: str, amount: str, plan: str, date: str, link: str):
    return send_email(
        to=user_email,
        subject=f"🧾 Tu recibo de OZMAR Sports - {plan}",
        template_name="receipt",
        context={
            "name": user_name,
            "amount": amount,
            "plan": plan,
            "date": date,
            "link": link
        },
        tags=["billing", "receipt"]
    )
