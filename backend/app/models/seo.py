# backend/app/models/seo.py
"""
Modelo para la gestión de metadatos SEO personalizados por URL.
Permite sobreescribir títulos, descripciones y esquemas JSON-LD desde el admin.
"""
from __future__ import annotations
from datetime import datetime
from typing import Optional
from sqlalchemy import Boolean, DateTime, Integer, String, Text
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column
from sqlalchemy.sql import func
from app.database import Base

class SEOMetadata(Base):
    __tablename__ = "seo_metadata"

    # ── Identidad ─────────────────────────────────────────────────────────────
    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    
    # ── Configuración por Path ────────────────────────────────────────────────
    # path debe ser único para evitar duplicados (ej: "/es/estadisticas")
    path: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    
    # ── Metadatos Estándar ────────────────────────────────────────────────────
    title:       Mapped[Optional[str]] = mapped_column(String(200))
    description: Mapped[Optional[str]] = mapped_column(Text)
    keywords:    Mapped[Optional[str]] = mapped_column(Text)
    
    # ── Metadatos Sociales & Avanzados ────────────────────────────────────────
    og_image:      Mapped[Optional[str]] = mapped_column(String(500))
    canonical_url: Mapped[Optional[str]] = mapped_column(String(500))
    
    # ── Datos Estructurados Personalizados (JSON-LD) ──────────────────────────
    # Si se provee, se añade a la lista de esquemas generada dinámicamente
    custom_json_ld: Mapped[Optional[dict]] = mapped_column(JSONB, default=None)
    
    # ── Control ───────────────────────────────────────────────────────────────
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)

    # ── Auditoría ─────────────────────────────────────────────────────────────
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), onupdate=func.now(), server_default=func.now()
    )

    def __repr__(self) -> str:
        return f"<SEOMetadata(path={self.path!r}, title={self.title!r})>"
