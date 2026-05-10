# backend/app/models/user.py
"""Modelo de Usuario con autenticación y perfil"""
from datetime import datetime
from typing import Optional
from sqlalchemy import String, Boolean, DateTime, Integer, ForeignKey, BigInteger, JSON, Float, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func
import uuid as uuid_pkg

from app.database import Base
# Import model here to ensure it's in the registry for relationship resolution
from app.models.bankroll import UserBankrollSettings 

class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    uuid: Mapped[uuid_pkg.UUID] = mapped_column(
        default=uuid_pkg.uuid4, unique=True, index=True
    )
    email: Mapped[str] = mapped_column(String(255), unique=True, nullable=False, index=True)
    username: Mapped[str] = mapped_column(String(100), unique=True, nullable=False, index=True)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    
    first_name: Mapped[Optional[str]] = mapped_column(String(100))
    last_name: Mapped[Optional[str]] = mapped_column(String(100))
    avatar_url: Mapped[Optional[str]] = mapped_column(String(500))
    
    country_id: Mapped[Optional[int]] = mapped_column(ForeignKey("countries.id"))
    timezone: Mapped[str] = mapped_column(String(50), default="America/Bogota")
    language: Mapped[str] = mapped_column(String(10), default="es")
    favorite_team_id: Mapped[Optional[int]] = mapped_column(ForeignKey("teams.id"))
    
    role: Mapped[str] = mapped_column(String(20), default="free")
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    is_verified: Mapped[bool] = mapped_column(Boolean, default=False)
    
    # Perfil Público / Leaderboard
    is_public: Mapped[bool] = mapped_column(Boolean, default=True)
    public_bio: Mapped[Optional[str]] = mapped_column(String(200))
    rating: Mapped[float] = mapped_column(Float, default=0.0)
    total_points: Mapped[float] = mapped_column(Float, default=0.0)
    current_streak: Mapped[int] = mapped_column(Integer, default=0)
    
    # Stripe / Monetización
    stripe_customer_id: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    stripe_subscription_id: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    subscription_status: Mapped[str] = mapped_column(String(20), default="inactive")
    subscription_tier: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)
    
    # Telegram Integration
    telegram_id: Mapped[Optional[int]] = mapped_column(BigInteger, unique=True, index=True)
    telegram_prefs: Mapped[Optional[dict]] = mapped_column(
        JSON, 
        default=lambda: {
            "alerts": True, 
            "countries": [], # Deprecated: replaced by specific leagues
            "leagues": [],   # IDs de competiciones tipo 'league'
            "cups": [],      # Nombres de competiciones tipo 'cup'
            "min_efficiency": 70, 
            "live_goals": True,
            "tier_filter": "all"
        }
    )
    
    # Security / 2FA
    totp_secret: Mapped[Optional[str]] = mapped_column(String(32), nullable=True) # Base32 secret
    totp_enabled: Mapped[bool] = mapped_column(Boolean, default=False)
    
    last_login_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )
    
    # Relaciones
    country = relationship("Country", back_populates="users")
    favorite_team = relationship("Team", back_populates="favorite_users")
    subscription = relationship("UserSubscription", back_populates="user", uselist=False, cascade="all, delete-orphan")
    quiniela_entries = relationship("QuinielaEntry", back_populates="user", cascade="all, delete-orphan")
    telegram_account = relationship("TelegramUser", back_populates="user", uselist=False)
    email_prefs = relationship("UserEmailPrefs", back_populates="user", uselist=False, cascade="all, delete-orphan")
    badges = relationship("UserBadge", back_populates="user", cascade="all, delete-orphan")
    notification_settings = relationship("UserNotificationPref", back_populates="user", uselist=False, cascade="all, delete-orphan")
    push_subscriptions = relationship("PushSubscription", back_populates="user", cascade="all, delete-orphan")
    bankroll_settings = relationship("UserBankrollSettings", back_populates="user", uselist=False, cascade="all, delete-orphan")
    # World Cup 2026 Relationships
    owned_wc_pools = relationship("WorldCupPool", back_populates="owner", cascade="all, delete-orphan")
    wc_pool_memberships = relationship("WorldCupPoolMember", back_populates="user", cascade="all, delete-orphan")
    wc_predictions = relationship("WorldCupPrediction", back_populates="user", cascade="all, delete-orphan")
    wc_bracket = relationship("WorldCupUserBracket", back_populates="user", uselist=False, cascade="all, delete-orphan")

    @property
    def tier(self) -> str:
        """Alias para subscription_tier o fallback a role"""
        return self.subscription_tier or self.role or "free"

    def __repr__(self) -> str:
        return f"<User(id={self.id}, username='{self.username}')>"

class UserTierUsage(Base):
    __tablename__ = "user_tier_usage"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    feature: Mapped[str] = mapped_column(String(50), nullable=False) # e.g., 'picks', 'explanations'
    period: Mapped[str] = mapped_column(String(20), nullable=False) # 'daily', 'weekly'
    count: Mapped[int] = mapped_column(Integer, default=0)
    reset_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    __table_args__ = (
        UniqueConstraint('user_id', 'feature', 'period', 'reset_at', name='uix_user_tier_quota'),
    )

    user = relationship("User", backref="tier_usage")