from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, JSON, Text
from sqlalchemy.orm import relationship, Mapped, mapped_column
from sqlalchemy.sql import func
from app.database import Base
from datetime import datetime, timezone
from typing import Optional, List

class UserNotificationPref(Base):
    __tablename__ = "user_notification_prefs"
    
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), unique=True, index=True)
    
    # Canales
    push_web_enabled: Mapped[bool] = mapped_column(Boolean, default=True)
    push_mobile_enabled: Mapped[bool] = mapped_column(Boolean, default=True)
    telegram_enabled: Mapped[bool] = mapped_column(Boolean, default=True)
    email_enabled: Mapped[bool] = mapped_column(Boolean, default=True)
    
    # Tópicos/Categorías
    pick_alerts: Mapped[bool] = mapped_column(Boolean, default=True)
    quiniela_reminders: Mapped[bool] = mapped_column(Boolean, default=True)
    marketing_updates: Mapped[bool] = mapped_column(Boolean, default=False)
    
    # Horarios de silencio (JSON: {start: 22, end: 8})
    quiet_hours: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    
    user = relationship("User", back_populates="notification_settings")

class PushSubscription(Base):
    __tablename__ = "push_subscriptions"
    
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    
    platform: Mapped[str] = mapped_column(String(20)) # web, android, ios
    endpoint: Mapped[str] = mapped_column(Text, nullable=False)
    p256dh: Mapped[Optional[str]] = mapped_column(String(255))
    auth: Mapped[Optional[str]] = mapped_column(String(255))
    
    # OneSignal player_id o FCM token
    provider_token: Mapped[Optional[str]] = mapped_column(String(255), index=True)
    
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    last_used: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    user = relationship("User", back_populates="push_subscriptions")

class NotificationEvent(Base):
    """Log de notificaciones enviadas para auditoría y analytics."""
    __tablename__ = "notification_events"
    
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    
    type: Mapped[str] = mapped_column(String(50)) # pick_alert, reminder, etc.
    channel: Mapped[str] = mapped_column(String(20)) # push, telegram, email
    status: Mapped[str] = mapped_column(String(20)) # sent, opened, failed
    
    metadata_json: Mapped[Optional[dict]] = mapped_column(JSON) # data extra del evento
    
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

class BulkNotificationTask(Base):
    """Tarea masiva enviada por un administrador."""
    __tablename__ = "bulk_notification_tasks"
    
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    admin_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    
    type: Mapped[str] = mapped_column(String(50)) # vip_prediction, maintenance, etc.
    content: Mapped[dict] = mapped_column(JSON) # El payload enviado
    
    total_recipients: Mapped[int] = mapped_column(Integer, default=0)
    sent_count: Mapped[int] = mapped_column(Integer, default=0)
    failed_count: Mapped[int] = mapped_column(Integer, default=0)
    
    status: Mapped[str] = mapped_column(String(20), default="pending") # pending, running, completed, failed
    
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
