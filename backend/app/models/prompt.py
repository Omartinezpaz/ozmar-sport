"""Versiones de prompts, ratings de explicaciones y A/B testing."""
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


class PromptVersion(Base):
    """Versión versionada de un prompt para el motor LLM."""
    __tablename__ = "prompt_versions"

    id:           Mapped[int]      = mapped_column(Integer, primary_key=True)
    type:         Mapped[str]      = mapped_column(String(50), index=True)  # 1x2, value_bet, etc.
    version:      Mapped[str]      = mapped_column(String(20))
    template:     Mapped[str]      = mapped_column(Text)
    model_config: Mapped[dict]     = mapped_column(JSONB)  # {model, temp, etc}
    is_active:    Mapped[bool]     = mapped_column(Boolean, default=False, index=True)
    created_at:   Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    def __repr__(self) -> str:
        active = "active" if self.is_active else "inactive"
        return f"<PromptVersion(type={self.type!r}, v={self.version!r}, {active})>"


class ExplanationRating(Base):
    """Feedback del usuario sobre la calidad de una explicación IA."""
    __tablename__ = "explanation_ratings"

    id:                Mapped[int]           = mapped_column(Integer, primary_key=True)
    prediction_id:     Mapped[int]           = mapped_column(Integer, index=True)
    user_id:           Mapped[int]           = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    prompt_version_id: Mapped[int]           = mapped_column(ForeignKey("prompt_versions.id"), index=True)
    clarity_score:     Mapped[int]           = mapped_column(Integer)  # 1-5
    usefulness_score:  Mapped[int]           = mapped_column(Integer)  # 1-5
    feedback_text:     Mapped[Optional[str]] = mapped_column(Text)
    timestamp:         Mapped[datetime]      = mapped_column(DateTime(timezone=True), server_default=func.now())

    # ── Relaciones ────────────────────────────────────────────────────────────
    user:           Mapped[User]          = relationship("User")
    prompt_version: Mapped[PromptVersion] = relationship("PromptVersion")

    def __repr__(self) -> str:
        return f"<ExplanationRating(prediction={self.prediction_id}, clarity={self.clarity_score}, useful={self.usefulness_score})>"


class ABTest(Base):
    """Test A/B entre dos versiones de prompt."""
    __tablename__ = "ab_tests"

    id:           Mapped[int] = mapped_column(Integer, primary_key=True)
    test_id:      Mapped[str] = mapped_column(String(100), unique=True, index=True)
    type:         Mapped[str] = mapped_column(String(50))
    variant_a_id: Mapped[int] = mapped_column(ForeignKey("prompt_versions.id"), index=True)
    variant_b_id: Mapped[int] = mapped_column(ForeignKey("prompt_versions.id"), index=True)
    split_ratio:  Mapped[int] = mapped_column(Integer, default=50)  # % para B
    status:       Mapped[str] = mapped_column(String(20), default="running")  # running, completed

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    # ── Relaciones ────────────────────────────────────────────────────────────
    variant_a: Mapped[PromptVersion] = relationship("PromptVersion", foreign_keys=[variant_a_id])
    variant_b: Mapped[PromptVersion] = relationship("PromptVersion", foreign_keys=[variant_b_id])

    def __repr__(self) -> str:
        return f"<ABTest(id={self.test_id!r}, type={self.type!r}, status={self.status!r})>"
