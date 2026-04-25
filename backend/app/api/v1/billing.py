import os
import stripe
from fastapi import APIRouter, Request, HTTPException, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database import get_db
from app.models.user import User
from app.api.v1.auth import get_current_user
from app.schemas.responses import ApiResponse
from pydantic import BaseModel
from datetime import datetime
from app.workers.email_tasks import send_receipt_task
from app.config import settings

router = APIRouter(prefix="/billing", tags=["💳 Billing"])

stripe.api_key = settings.STRIPE_SECRET_KEY
WEBHOOK_SECRET = settings.STRIPE_WEBHOOK_SECRET

# Mapeo Price ID → Tier
PRICE_MAP = {
    settings.STRIPE_PRICE_PRO: "pro",
    settings.STRIPE_PRICE_ELITE: "elite"
}

class CheckoutRequest(BaseModel):
    price_id: str

@router.post("/create-checkout-session")
async def create_checkout_session(
    payload: CheckoutRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    price_id = payload.price_id
    if price_id not in PRICE_MAP:
        raise HTTPException(status_code=400, detail="Plan no disponible o ID de precio inválido")
        
    try:
        # URL base del frontend
        frontend_url = settings.FRONTEND_URL

        # Crear o recuperar cliente en Stripe
        if not current_user.stripe_customer_id:
            customer = stripe.Customer.create(
                email=current_user.email,
                name=f"{current_user.first_name or ''} {current_user.last_name or ''}".strip() or current_user.username,
                metadata={"user_id": current_user.id}
            )
            current_user.stripe_customer_id = customer.id
            await db.commit()

        session = stripe.checkout.Session.create(
            customer=current_user.stripe_customer_id,
            payment_method_types=["card"],
            line_items=[{"price": price_id, "quantity": 1}],
            mode="subscription",
            success_url=f"{frontend_url}/dashboard/billing/success?session_id={{CHECKOUT_SESSION_ID}}",
            cancel_url=f"{frontend_url}/dashboard/upgrade",
            metadata={
                "user_id": current_user.id, 
                "tier": PRICE_MAP[price_id]
            }
        )
        return {"url": session.url}
    except stripe.error.StripeError as e:
        raise HTTPException(status_code=500, detail=f"Error con Stripe: {str(e)}")

@router.post("/webhook")
async def stripe_webhook(request: Request, db: AsyncSession = Depends(get_db)):
    payload = await request.body()
    sig_header = request.headers.get("stripe-signature")
    
    if not sig_header:
        raise HTTPException(status_code=400, detail="Missing stripe-signature header")

    try:
        event = stripe.Webhook.construct_event(payload, sig_header, WEBHOOK_SECRET)
    except (ValueError, stripe.error.SignatureVerificationError) as e:
        raise HTTPException(status_code=400, detail=f"Invalid webhook signature: {str(e)}")

    data = event["data"]["object"]
    
    if event["type"] == "checkout.session.completed":
        # Manejo inicial opcional
        pass

    elif event["type"] in ("customer.subscription.created", "customer.subscription.updated"):
        if data["status"] == "active":
            # Extraer metadata de la sesión de checkout si es posible, 
            # o buscar por el customer_id
            user_id = data.get("metadata", {}).get("user_id")
            tier = data.get("metadata", {}).get("tier")
            
            if not user_id:
                # Si no está en la suscripción, buscar al usuario por customer_id
                customer_id = data["customer"]
                stmt = select(User).where(User.stripe_customer_id == customer_id)
                result = await db.execute(stmt)
                user = result.scalar_one_or_none()
            else:
                stmt = select(User).where(User.id == int(user_id))
                result = await db.execute(stmt)
                user = result.scalar_one_or_none()

            if user:
                user.stripe_subscription_id = data["id"]
                user.subscription_status = "active"
                
                # Extraer monto y moneda
                # subscription -> latest_invoice -> total / 100
                amount_formatted = "Consultar Portal"
                try:
                    # Buscamos el precio en los items
                    price_data = data['items']['data'][0]['price']
                    unit_amount = price_data['unit_amount'] / 100
                    currency = price_data['currency'].upper()
                    amount_formatted = f"{unit_amount:,.2f} {currency}"
                except (KeyError, IndexError, TypeError):
                    pass

                # Si el tier no viene en metadata (a veces no hereda de la sesión)
                if not tier:
                    price_id = data['items']['data'][0]['price']['id']
                    tier = PRICE_MAP.get(price_id, "pro")
                
                user.subscription_tier = tier
                user.role = tier
                await db.commit()

                # Enviar Recibo (Background Task)
                send_receipt_task.delay(
                    user.email,
                    f"{user.first_name or ''} {user.last_name or ''}".strip() or user.username,
                    amount_formatted,
                    tier.capitalize(),
                    datetime.now().strftime("%d/%m/%Y"),
                    f"{settings.FRONTEND_URL}/dashboard/billing"
                )

    elif event["type"] == "customer.subscription.deleted":
        sub_id = data["id"]
        stmt = select(User).where(User.stripe_subscription_id == sub_id)
        result = await db.execute(stmt)
        user = result.scalar_one_or_none()
        
        if user:
            user.subscription_status = "canceled"
            user.subscription_tier = None
            user.role = "free"
            await db.commit()

    return {"received": True}
