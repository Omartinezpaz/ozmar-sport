"""
Módulo de gestión de contenido dinámico para landing page.
Bloques de contenido, slots publicitarios y comentarios de usuarios.
"""
from __future__ import annotations

from datetime import datetime
from typing import TYPE_CHECKING, Optional

from sqlalchemy import Boolean, DateTime, ForeignKey, Index, Integer, String
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func

from app.database import Base

if TYPE_CHECKING:
    from app.models.user import User


class AdminContentBlock(Base):
    """Bloques de contenido configurables: slider, secciones, ads, widgets."""
    __tablename__ = "admin_content_blocks"

    __table_args__ = (
        Index("idx_content_section_active", "section_slug", "is_active"),
        Index("idx_content_order", "section_slug", "order_index"),
        Index("idx_content_audience", "target_audience", "is_active"),
    )

    # ── Identidad ─────────────────────────────────────────────────────────────
    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)

    # ── Configuración ─────────────────────────────────────────────────────────
    section_slug:    Mapped[str]           = mapped_column(String(50),  nullable=False, index=True)
    content_type:    Mapped[str]           = mapped_column(String(30),  nullable=False)  # 'slider', 'section', 'ad_slot', 'widget'
    title:           Mapped[Optional[str]] = mapped_column(String(200))
    config_json:     Mapped[Optional[dict]] = mapped_column(JSONB, default=dict)
    is_active:       Mapped[bool]          = mapped_column(Boolean, default=True, index=True)
    order_index:     Mapped[int]           = mapped_column(Integer, default=0, index=True)
    target_audience: Mapped[str]           = mapped_column(String(20), default="all")  # 'all', 'guests', 'registered', 'premium'

    # ── Auditoría ─────────────────────────────────────────────────────────────
    created_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), onupdate=func.now())

    def __repr__(self) -> str:
        return f"<AdminContentBlock(id={self.id}, slug={self.section_slug!r}, type={self.content_type!r})>"


class AdSlot(Base):
    """Espacios publicitarios con rotación, targeting y métricas."""
    __tablename__ = "ad_slots"

    __table_args__ = (
        Index("idx_ad_active_dates", "is_active", "start_date", "end_date"),
        Index("idx_ad_slot_name", "slot_name", "is_active"),
    )

    # ── Identidad ─────────────────────────────────────────────────────────────
    id: Mapped[int] = mapped_column(Integer, primary_key=True)

    # ── Configuración ─────────────────────────────────────────────────────────
    slot_name:   Mapped[str]            = mapped_column(String(50),  nullable=False, index=True)
    ad_type:     Mapped[str]            = mapped_column(String(20),  nullable=False)  # 'image', 'video', 'html', 'affiliate'
    content_url: Mapped[Optional[str]]  = mapped_column(String(500))
    click_url:   Mapped[Optional[str]]  = mapped_column(String(500))
    config_json: Mapped[Optional[dict]] = mapped_column(JSONB, default=dict)

    # ── Métricas ──────────────────────────────────────────────────────────────
    impression_count: Mapped[int]  = mapped_column(Integer, default=0)
    click_count:      Mapped[int]  = mapped_column(Integer, default=0)
    is_active:        Mapped[bool] = mapped_column(Boolean, default=True)

    # ── Vigencia ──────────────────────────────────────────────────────────────
    start_date: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True))
    end_date:   Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True))

    def __repr__(self) -> str:
        return f"<AdSlot(id={self.id}, slot={self.slot_name!r}, type={self.ad_type!r}, active={self.is_active})>"


class UserComment(Base):
    """Comentarios de usuarios con moderación para sección de engagement."""
    __tablename__ = "user_comments"

    __table_args__ = (
        Index("idx_comments_section_approved", "section_ref", "is_approved", "created_at"),
    )

    # ── Identidad ─────────────────────────────────────────────────────────────
    id: Mapped[int] = mapped_column(Integer, primary_key=True)

    # ── Datos ─────────────────────────────────────────────────────────────────
    user_id:     Mapped[int]           = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    section_ref: Mapped[str]           = mapped_column(String(50),   nullable=False)
    content:     Mapped[str]           = mapped_column(String(1000), nullable=False)
    is_approved: Mapped[bool]          = mapped_column(Boolean, default=False, index=True)
    parent_id:   Mapped[Optional[int]] = mapped_column(ForeignKey("user_comments.id", ondelete="CASCADE"))

    # ── Auditoría ─────────────────────────────────────────────────────────────
    created_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), server_default=func.now())

    # ── Relaciones ────────────────────────────────────────────────────────────
    user: Mapped[User] = relationship("User")

    def __repr__(self) -> str:
        return f"<UserComment(id={self.id}, section={self.section_ref!r}, approved={self.is_approved})>"
