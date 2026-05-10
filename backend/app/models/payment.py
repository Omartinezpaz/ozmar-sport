"""Planes de suscripción y suscripciones de usuario (Stripe)."""
from __future__ import annotations

import enum
from datetime import datetime
from typing import TYPE_CHECKING, Optional

from sqlalchemy import Boolean, DateTime, Enum as SQLEnum, Float, ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func

from app.database import Base

if TYPE_CHECKING:
    from app.models.user import User


class PlanType(str, enum.Enum):
    FREE   = "free"
    PRO    = "pro"
    EXPERT = "expert"


class SubscriptionStatus(str, enum.Enum):
    ACTIVE     = "active"
    PAST_DUE   = "past_due"
    CANCELED   = "canceled"
    INCOMPLETE = "incomplete"


class SubscriptionPlan(Base):
    """Plan de suscripción con integración Stripe."""
    __tablename__ = "subscription_plans"

    id:              Mapped[int]           = mapped_column(Integer, primary_key=True)
    name:            Mapped[str]           = mapped_column(String(50))  # Free, Pro, Expert
    type:            Mapped[PlanType]      = mapped_column(SQLEnum(PlanType), unique=True)
    price:           Mapped[float]         = mapped_column(Float, default=0.0)
    currency:        Mapped[str]           = mapped_column(String(10), default="USD")
    interval:        Mapped[str]           = mapped_column(String(20), default="month")  # month, year
    stripe_price_id: Mapped[Optional[str]] = mapped_column(String(100))
    is_active:       Mapped[bool]          = mapped_column(Boolean, default=True)

    def __repr__(self) -> str:
        return f"<SubscriptionPlan(name={self.name!r}, type={self.type.value}, price={self.price})>"


class UserSubscription(Base):
    """Suscripción activa de un usuario vinculada a un plan Stripe."""
    __tablename__ = "user_subscriptions"

    id:                     Mapped[int]                = mapped_column(Integer, primary_key=True)
    user_id:                Mapped[int]                = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), unique=True, index=True)
    plan_id:                Mapped[Optional[int]]      = mapped_column(ForeignKey("subscription_plans.id"), index=True)
    stripe_customer_id:     Mapped[Optional[str]]      = mapped_column(String(100), index=True)
    stripe_subscription_id: Mapped[Optional[str]]      = mapped_column(String(100))
    status:                 Mapped[SubscriptionStatus]  = mapped_column(SQLEnum(SubscriptionStatus), default=SubscriptionStatus.ACTIVE)
    current_period_end:     Mapped[Optional[datetime]]  = mapped_column(DateTime(timezone=True))
    cancel_at_period_end:   Mapped[bool]               = mapped_column(Boolean, default=False)
    updated_at:             Mapped[datetime]            = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    # ── Relaciones ────────────────────────────────────────────────────────────
    user: Mapped[User]                        = relationship("User", back_populates="subscription")
    plan: Mapped[Optional[SubscriptionPlan]]  = relationship("SubscriptionPlan")

    def __repr__(self) -> str:
        return f"<UserSubscription(user={self.user_id}, status={self.status.value})>"
