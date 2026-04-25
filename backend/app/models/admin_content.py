# backend/app/models/admin_content.py
"""
Módulo de gestión de contenido dinámico para landing page.
Diseñado con tus buenas prácticas: JSONB para config, índices para performance, sin hardcodear creds.
"""
from sqlalchemy import Column, Integer, String, Boolean, DateTime, Index, ForeignKey
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.sql import func
from app.database import Base

class AdminContentBlock(Base):
    """Bloques de contenido configurables: slider, secciones, ads, widgets."""
    __tablename__ = "admin_content_blocks"
    
    id = Column(Integer, primary_key=True, index=True)
    section_slug = Column(String(50), nullable=False, index=True)  # 'hero_slider', 'quinielas', 'services'
    content_type = Column(String(30), nullable=False)  # 'slider', 'section', 'ad_slot', 'widget'
    title = Column(String(200))
    config_json = Column(JSONB, default=dict)  # { "items": [...], "autoplay": true, "cta_link": "/register" }
    is_active = Column(Boolean, default=True, index=True)
    order_index = Column(Integer, default=0, index=True)
    target_audience = Column(String(20), default="all")  # 'all', 'guests', 'registered', 'premium'
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # ✅ Tus preferencias: índices compuestos para queries frecuentes
    __table_args__ = (
        Index("idx_content_section_active", "section_slug", "is_active"),
        Index("idx_content_order", "section_slug", "order_index"),
        Index("idx_content_audience", "target_audience", "is_active"),
    )

class AdSlot(Base):
    """Espacios publicitarios con rotación, targeting y métricas."""
    __tablename__ = "ad_slots"
    
    id = Column(Integer, primary_key=True)
    slot_name = Column(String(50), nullable=False, index=True)  # 'landing_top', 'sidebar_mid' — multiple ads per slot for rotation
    ad_type = Column(String(20), nullable=False)  # 'image', 'video', 'html', 'affiliate'
    content_url = Column(String(500))  # URL de imagen/video
    click_url = Column(String(500))  # URL de destino al hacer click
    config_json = Column(JSONB, default=dict)  # { "rotation_weight": 1.0, "targeting": { "countries": ["ES", "MX"] } }
    impression_count = Column(Integer, default=0)
    click_count = Column(Integer, default=0)
    is_active = Column(Boolean, default=True)
    start_date = Column(DateTime(timezone=True))
    end_date = Column(DateTime(timezone=True))
    
    __table_args__ = (
        Index("idx_ad_active_dates", "is_active", "start_date", "end_date"),
        Index("idx_ad_slot_name", "slot_name", "is_active"),
    )

class UserComment(Base):
    """Comentarios de usuarios con moderación (para sección de engagement)."""
    __tablename__ = "user_comments"
    
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    section_ref = Column(String(50), nullable=False)  # 'landing_services', 'quinielas_section'
    content = Column(String(1000), nullable=False)
    is_approved = Column(Boolean, default=False, index=True)  # Moderación manual/auto
    parent_id = Column(Integer, ForeignKey("user_comments.id"))  # Para hilos de respuestas
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    __table_args__ = (
        Index("idx_comments_section_approved", "section_ref", "is_approved", "created_at"),
    )
