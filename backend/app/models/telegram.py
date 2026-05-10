"""Usuarios vinculados a Telegram y log de mensajes."""
from __future__ import annotations

from datetime import datetime
from typing import TYPE_CHECKING, Optional

from sqlalchemy import BigInteger, DateTime, ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func

from app.database import Base

if TYPE_CHECKING:
    from app.models.user import User


class TelegramUser(Base):
    """Vinculación entre cuenta web y cuenta de Telegram."""
    __tablename__ = "telegram_users"

    id:          Mapped[int]           = mapped_column(Integer, primary_key=True)
    telegram_id: Mapped[int]           = mapped_column(BigInteger, unique=True, index=True)
    user_id:     Mapped[int]           = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False, unique=True, index=True)
    username:    Mapped[Optional[str]] = mapped_column(String(100), nullable=True)

    # ── Relaciones ────────────────────────────────────────────────────────────
    user: Mapped[User] = relationship("User", back_populates="telegram_account")

    def __repr__(self) -> str:
        return f"<TelegramUser(tg_id={self.telegram_id}, user={self.user_id})>"


class TelegramMessageLog(Base):
    """Log de mensajes procesados por el bot."""
    __tablename__ = "telegram_message_logs"

    id:          Mapped[int]      = mapped_column(Integer, primary_key=True)
    telegram_id: Mapped[int]      = mapped_column(BigInteger, index=True)
    content:     Mapped[str]      = mapped_column(String(2000))
    created_at:  Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    def __repr__(self) -> str:
        return f"<TelegramMessageLog(tg_id={self.telegram_id})>"
