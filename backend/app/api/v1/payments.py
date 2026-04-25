from fastapi import APIRouter, Depends, HTTPException, Body
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.api.deps import get_current_user
from app.models.user import User
from app.models.payment import SubscriptionPlan
from app.services.subscription_service import SubscriptionService
from app.schemas.responses import ApiResponse
from sqlalchemy import select

router = APIRouter()

@router.get("/plans")
async def list_plans(db: AsyncSession = Depends(get_db)):
    """Lista los planes de suscripción disponibles."""
    stmt = select(SubscriptionPlan).where(SubscriptionPlan.is_active == True)
    result = await db.execute(stmt)
    return ApiResponse(data=result.scalars().all())

@router.post("/create-checkout")
async def create_checkout(
    plan_id: int = Body(..., embed=True),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Crea una sesión de checkout de Stripe para un plan específico."""
    stmt = select(SubscriptionPlan).where(SubscriptionPlan.id == plan_id)
    result = await db.execute(stmt)
    plan = result.scalar_one_or_none()
    
    if not plan or not plan.stripe_price_id:
        raise HTTPException(status_code=404, detail="Plan no encontrado o no disponible para pago")
    
    checkout_url = await SubscriptionService.create_checkout_session(
        user_id=current_user.id,
        user_email=current_user.email,
        price_id=plan.stripe_price_id
    )
    
    return ApiResponse(data={"checkout_url": checkout_url})
