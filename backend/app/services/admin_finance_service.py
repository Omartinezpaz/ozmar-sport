import stripe
from app.config import settings

async def create_portal_session(customer_id: str):
    """Genera un enlace temporal para que el usuario gestione su suscripción en Stripe."""
    session = stripe.billing_portal.Session.create(
        customer=customer_id,
        return_url=f"{settings.FRONTEND_URL}/billing"
    )
    return session.url

async def get_mrr_metrics():
    """Calcula el MRR (Monthly Recurring Revenue) proyectado basado en suscripciones activas."""
    subscriptions = stripe.Subscription.list(status="active")
    total_mrr = sum(sub.plan.amount for sub in subscriptions) / 100
    return {
        "mrr": total_mrr,
        "active_customers": len(subscriptions),
        "currency": "EUR"
    }
