"""Sistema de notificaciones: preferencias, suscripciones push y logs."""
from __future__ import annotations

from datetime import datetime
from typing import TYPE_CHECKING, Optional

from sqlalchemy import Boolean, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func

from app.database import Base

if TYPE_CHECKING:
    from app.models.user import User


class UserNotificationPref(Base):
    """Preferencias de notificación por canal y tópico."""
    __tablename__ = "user_notification_prefs"

    id:      Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), unique=True, index=True)

    # ── Canales ───────────────────────────────────────────────────────────────
    push_web_enabled:    Mapped[bool] = mapped_column(Boolean, default=True)
    push_mobile_enabled: Mapped[bool] = mapped_column(Boolean, default=True)
    telegram_enabled:    Mapped[bool] = mapped_column(Boolean, default=True)
    email_enabled:       Mapped[bool] = mapped_column(Boolean, default=True)

    # ── Tópicos ───────────────────────────────────────────────────────────────
    pick_alerts:        Mapped[bool] = mapped_column(Boolean, default=True)
    goal_alerts:        Mapped[bool] = mapped_column(Boolean, default=True)
    daily_digest:       Mapped[bool] = mapped_column(Boolean, default=True)
    quiniela_reminders: Mapped[bool] = mapped_column(Boolean, default=True)
    marketing_updates:  Mapped[bool] = mapped_column(Boolean, default=False)

    # ── Horarios de silencio ──────────────────────────────────────────────────
    quiet_hours: Mapped[Optional[dict]] = mapped_column(JSONB, nullable=True)  # {start: 22, end: 8}

    # ── Relaciones ────────────────────────────────────────────────────────────
    user: Mapped[User] = relationship("User", back_populates="notification_settings")

    def __repr__(self) -> str:
        return f"<UserNotificationPref(user={self.user_id})>"


class PushSubscription(Base):
    """Suscripción a notificaciones push por dispositivo."""
    __tablename__ = "push_subscriptions"

    id:      Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)

    # ── Dispositivo ───────────────────────────────────────────────────────────
    platform:       Mapped[str]           = mapped_column(String(20))  # web, android, ios
    endpoint:       Mapped[str]           = mapped_column(Text, nullable=False)
    p256dh:         Mapped[Optional[str]] = mapped_column(String(255))
    auth:           Mapped[Optional[str]] = mapped_column(String(255))
    provider_token: Mapped[Optional[str]] = mapped_column(String(255), index=True)  # OneSignal / FCM

    # ── Auditoría ─────────────────────────────────────────────────────────────
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    last_used:  Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    # ── Relaciones ────────────────────────────────────────────────────────────
    user: Mapped[User] = relationship("User", back_populates="push_subscriptions")

    def __repr__(self) -> str:
        return f"<PushSubscription(user={self.user_id}, platform={self.platform!r})>"


class NotificationEvent(Base):
    """Log de notificaciones enviadas para auditoría y analytics."""
    __tablename__ = "notification_events"

    id:      Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)

    type:    Mapped[str] = mapped_column(String(50))  # pick_alert, reminder, etc.
    channel: Mapped[str] = mapped_column(String(20))  # push, telegram, email
    status:  Mapped[str] = mapped_column(String(20))  # sent, opened, failed

    metadata_json: Mapped[Optional[dict]] = mapped_column(JSONB)

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    def __repr__(self) -> str:
        return f"<NotificationEvent(user={self.user_id}, type={self.type!r}, channel={self.channel!r})>"


class BulkNotificationTask(Base):
    """Tarea masiva de notificación enviada por un administrador."""
    __tablename__ = "bulk_notification_tasks"

    id:       Mapped[int]           = mapped_column(Integer, primary_key=True)
    admin_id: Mapped[Optional[int]] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"), nullable=True)

    type:    Mapped[str]  = mapped_column(String(50))  # vip_prediction, maintenance, etc.
    content: Mapped[dict] = mapped_column(JSONB)

    # ── Métricas ──────────────────────────────────────────────────────────────
    total_recipients: Mapped[int] = mapped_column(Integer, default=0)
    sent_count:       Mapped[int] = mapped_column(Integer, default=0)
    failed_count:     Mapped[int] = mapped_column(Integer, default=0)
    status:           Mapped[str] = mapped_column(String(20), default="pending")  # pending, running, completed, failed

    # ── Auditoría ─────────────────────────────────────────────────────────────
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    def __repr__(self) -> str:
        return f"<BulkNotificationTask(id={self.id}, type={self.type!r}, status={self.status!r})>"
