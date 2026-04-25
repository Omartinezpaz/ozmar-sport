import logging
import stripe
from fastapi import HTTPException
from app.config import settings
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models.payment import UserSubscription, SubscriptionPlan

stripe.api_key = settings.STRIPE_SECRET_KEY
logger = logging.getLogger(__name__)

class SubscriptionService:
    @staticmethod
    async def create_checkout_session(user_id: int, user_email: str, price_id: str):
        try:
            session = stripe.checkout.Session.create(
                payment_method_types=["card"],
                customer_email=user_email,
                client_reference_id=str(user_id),
                line_items=[{"price": price_id, "quantity": 1}],
                mode="subscription",
                success_url=f"{settings.FRONTEND_URL}/subscription/success",
                cancel_url=f"{settings.FRONTEND_URL}/subscription/cancel",
                api_version=settings.STRIPE_API_VERSION
            )
            return session.url
        except Exception as e:
            logger.error(f"Error Stripe: {e}")
            raise HTTPException(status_code=500, detail="Error al iniciar pago")
            
    @staticmethod
    async def handle_webhook(payload: bytes, sig_header: str):
        try:
            event = stripe.Webhook.construct_event(
                payload, sig_header, settings.STRIPE_WEBHOOK_SECRET
            )
            return event
        except Exception as e:
            logger.error(f"Error Webhook Stripe: {e}")
            return None

    @staticmethod
    async def get_user_plan(db: AsyncSession, user_id: int) -> str:
        """
        Obtiene el nombre del plan actual del usuario.
        """
        try:
            stmt = select(SubscriptionPlan.name).join(
                UserSubscription, UserSubscription.plan_id == SubscriptionPlan.id
            ).where(
                UserSubscription.user_id == user_id,
                UserSubscription.status == "active"
            )
            result = await db.execute(stmt)
            plan_name = result.scalar_one_or_none()
            return plan_name or "free"
        except Exception as e:
            logger.error(f"Error obteniendo plan: {e}")
            return "free"
    @staticmethod
    async def create_customer_portal_session(customer_id: str):
        try:
            session = stripe.billing_portal.Session.create(
                customer=customer_id,
                return_url=f"{settings.FRONTEND_URL}/dashboard/subscription",
            )
            return session.url
        except Exception as e:
            logger.error(f"Error al crear portal de facturación: {e}")
            raise HTTPException(status_code=500, detail="No se pudo acceder al portal de pagos")

    @staticmethod
    async def get_subscription_details(db: AsyncSession, user_id: int):
        stmt = (
            select(UserSubscription)
            .where(UserSubscription.user_id == user_id)
        )
        result = await db.execute(stmt)
        return result.scalar_one_or_none()
