from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, JSON, Text
from sqlalchemy.orm import relationship, Mapped, mapped_column
from sqlalchemy.sql import func
from app.database import Base
from datetime import datetime, timezone
from typing import Optional

class EmailCampaign(Base):
    __tablename__ = "email_campaigns"
    
    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    subject_a: Mapped[str] = mapped_column(String(200), nullable=False)
    subject_b: Mapped[Optional[str]] = mapped_column(String(200))
    template_name: Mapped[str] = mapped_column(String(50), nullable=False)
    segment_filters: Mapped[dict] = mapped_column(JSON, default=dict)
    
    status: Mapped[str] = mapped_column(String(20), default="draft") # draft, scheduled, sending, completed
    schedule_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True))
    sent_count: Mapped[int] = mapped_column(Integer, default=0)
    open_count: Mapped[int] = mapped_column(Integer, default=0)
    click_count: Mapped[int] = mapped_column(Integer, default=0)
    
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

class EmailEvent(Base):
    __tablename__ = "email_events"
    
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    campaign_id: Mapped[Optional[int]] = mapped_column(ForeignKey("email_campaigns.id", ondelete="SET NULL"))
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"))
    
    event_type: Mapped[str] = mapped_column(String(20)) # sent, delivered, opened, clicked
    metadata_json: Mapped[Optional[dict]] = mapped_column(JSON)
    
    timestamp: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

class UserEmailPrefs(Base):
    __tablename__ = "user_email_prefs"
    
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), unique=True)
    
    marketing_enabled: Mapped[bool] = mapped_column(Boolean, default=True)
    alerts_enabled: Mapped[bool] = mapped_column(Boolean, default=True)
    quiniela_reminders: Mapped[bool] = mapped_column(Boolean, default=True)
    
    frequency: Mapped[str] = mapped_column(String(20), default="instant") # instant, daily, weekly
    unsubscribed_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True))
    
    user = relationship("User", back_populates="email_prefs")
