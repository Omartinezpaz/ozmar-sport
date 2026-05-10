"""Artículos del blog generados por IA o editoriales."""
from __future__ import annotations

from datetime import datetime
from typing import TYPE_CHECKING, List, Optional

from sqlalchemy import Boolean, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func

from app.database import Base

if TYPE_CHECKING:
    from app.models.user import User


class BlogPost(Base):
    """Entrada de blog con soporte SEO y generación por LLM."""
    __tablename__ = "blog_posts"

    # ── Identidad ─────────────────────────────────────────────────────────────
    id:   Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    slug: Mapped[str] = mapped_column(String(300), unique=True, index=True, nullable=False)

    # ── Contenido ─────────────────────────────────────────────────────────────
    title:       Mapped[str]           = mapped_column(String(300), nullable=False)
    content:     Mapped[str]           = mapped_column(Text, nullable=False)
    excerpt:     Mapped[Optional[str]] = mapped_column(String(500))
    cover_image: Mapped[Optional[str]] = mapped_column(String(500))

    # ── Autoría ───────────────────────────────────────────────────────────────
    author_id:       Mapped[Optional[int]] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"), index=True)
    is_published:    Mapped[bool]          = mapped_column(Boolean, default=False)
    is_ai_generated: Mapped[bool]          = mapped_column(Boolean, default=True)

    # ── SEO ───────────────────────────────────────────────────────────────────
    meta_title:       Mapped[Optional[str]]        = mapped_column(String(200))
    meta_description: Mapped[Optional[str]]        = mapped_column(String(500))
    tags:             Mapped[Optional[List[str]]]   = mapped_column(JSONB, default=list)

    # ── Auditoría ─────────────────────────────────────────────────────────────
    created_at:   Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at:   Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    published_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True))

    # ── Relaciones ────────────────────────────────────────────────────────────
    author: Mapped[Optional[User]] = relationship("User")

    def __repr__(self) -> str:
        status = "published" if self.is_published else "draft"
        return f"<BlogPost(id={self.id}, slug={self.slug!r}, {status})>"
