"""Campañas de email, eventos y preferencias de usuario."""
from __future__ import annotations

from datetime import datetime
from typing import TYPE_CHECKING, Optional

from sqlalchemy import Boolean, DateTime, ForeignKey, Integer, String
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func

from app.database import Base

if TYPE_CHECKING:
    from app.models.user import User


class EmailCampaign(Base):
    """Campaña de email marketing con A/B testing en asuntos."""
    __tablename__ = "email_campaigns"

    id:              Mapped[int]                = mapped_column(Integer, primary_key=True, index=True)
    name:            Mapped[str]                = mapped_column(String(100), nullable=False)
    subject_a:       Mapped[str]                = mapped_column(String(200), nullable=False)
    subject_b:       Mapped[Optional[str]]      = mapped_column(String(200))
    template_name:   Mapped[str]                = mapped_column(String(50), nullable=False)
    segment_filters: Mapped[dict]               = mapped_column(JSONB, default=dict)
    status:          Mapped[str]                = mapped_column(String(20), default="draft", index=True)
    schedule_at:     Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True))
    sent_count:      Mapped[int]                = mapped_column(Integer, default=0)
    open_count:      Mapped[int]                = mapped_column(Integer, default=0)
    click_count:     Mapped[int]                = mapped_column(Integer, default=0)
    created_at:      Mapped[datetime]           = mapped_column(DateTime(timezone=True), server_default=func.now())

    def __repr__(self) -> str:
        return f"<EmailCampaign(id={self.id}, name={self.name!r}, status={self.status!r})>"


class EmailEvent(Base):
    """Evento individual de una campaña: sent, delivered, opened, clicked."""
    __tablename__ = "email_events"

    id:            Mapped[int]                = mapped_column(Integer, primary_key=True)
    campaign_id:   Mapped[Optional[int]]      = mapped_column(ForeignKey("email_campaigns.id", ondelete="SET NULL"), index=True)
    user_id:       Mapped[int]                = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    event_type:    Mapped[str]                = mapped_column(String(20), index=True)
    metadata_json: Mapped[Optional[dict]]     = mapped_column(JSONB)
    timestamp:     Mapped[datetime]           = mapped_column(DateTime(timezone=True), server_default=func.now())

    def __repr__(self) -> str:
        return f"<EmailEvent(campaign={self.campaign_id}, type={self.event_type!r})>"


class UserEmailPrefs(Base):
    """Preferencias de email por usuario."""
    __tablename__ = "user_email_prefs"

    id:                  Mapped[int]                = mapped_column(Integer, primary_key=True)
    user_id:             Mapped[int]                = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), unique=True, index=True)
    marketing_enabled:   Mapped[bool]               = mapped_column(Boolean, default=True)
    alerts_enabled:      Mapped[bool]               = mapped_column(Boolean, default=True)
    quiniela_reminders:  Mapped[bool]               = mapped_column(Boolean, default=True)
    frequency:           Mapped[str]                = mapped_column(String(20), default="instant")
    unsubscribed_at:     Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True))

    # ── Relaciones ────────────────────────────────────────────────────────────
    user: Mapped[User] = relationship("User", back_populates="email_prefs")

    def __repr__(self) -> str:
        return f"<UserEmailPrefs(user={self.user_id}, marketing={self.marketing_enabled})>"
