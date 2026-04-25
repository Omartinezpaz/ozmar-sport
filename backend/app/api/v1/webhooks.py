import logging
from fastapi import APIRouter, Request, Header, HTTPException, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.services.subscription_service import SubscriptionService
from app.models.payment import UserSubscription, SubscriptionPlan, SubscriptionStatus
from sqlalchemy import select, update
import stripe

router = APIRouter()
logger = logging.getLogger(__name__)

@router.post("/stripe")
async def stripe_webhook(
    request: Request,
    stripe_signature: str = Header(None),
    db: AsyncSession = Depends(get_db)
):
    """Maneja los webhooks de Stripe para sincronizar suscripciones."""
    payload = await request.body()
    event = await SubscriptionService.handle_webhook(payload, stripe_signature)
    
    if not event:
        raise HTTPException(status_code=400, detail="Firma de webhook inválida")

    event_type = event["type"]
    data_object = event["data"]["object"]

    if event_type == "checkout.session.completed":
        await handle_checkout_completed(db, data_object)
    elif event_type == "invoice.paid":
        await handle_invoice_paid(db, data_object)
    elif event_type == "customer.subscription.deleted":
        await handle_subscription_deleted(db, data_object)
    
    return {"status": "success"}

async def handle_checkout_completed(db: AsyncSession, session: dict):
    user_id = int(session.get("client_reference_id"))
    stripe_sub_id = session.get("subscription")
    stripe_customer_id = session.get("customer")
    
    # Obtener el ID del precio para mapear al plan local
    # (En una sesión de checkout simple, podemos obtener el line_item)
    # Por ahora, actualizamos los campos básicos
    stmt = (
        update(UserSubscription)
        .where(UserSubscription.user_id == user_id)
        .values(
            stripe_subscription_id=stripe_sub_id,
            stripe_customer_id=stripe_customer_id,
            status=SubscriptionStatus.ACTIVE
        )
    )
    await db.execute(stmt)
    await db.commit()
    logger.info(f"✅ Pago completado para usuario {user_id}")

async def handle_invoice_paid(db: AsyncSession, invoice: dict):
    stripe_sub_id = invoice.get("subscription")
    # Prolongar la suscripción basada en el invoice
    stmt = (
        update(UserSubscription)
        .where(UserSubscription.stripe_subscription_id == stripe_sub_id)
        .values(status=SubscriptionStatus.ACTIVE)
    )
    await db.execute(stmt)
    await db.commit()

async def handle_subscription_deleted(db: AsyncSession, subscription: dict):
    stripe_sub_id = subscription.get("id")
    stmt = (
        update(UserSubscription)
        .where(UserSubscription.stripe_subscription_id == stripe_sub_id)
        .values(status=SubscriptionStatus.CANCELED)
    )
    await db.execute(stmt)
    await db.commit()
    logger.warning(f"❌ Suscripción {stripe_sub_id} cancelada.")
