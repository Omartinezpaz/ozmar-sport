"""Configuración administrativa y registro de sincronización API."""
from __future__ import annotations

from datetime import datetime
from typing import Optional

from sqlalchemy import DateTime, Float, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column
from sqlalchemy.sql import func

from app.database import Base


class AdminSetting(Base):
    """Par clave-valor para configuración global del sistema."""
    __tablename__ = "admin_settings"

    id:    Mapped[int] = mapped_column(Integer, primary_key=True)
    key:   Mapped[str] = mapped_column(String(100), unique=True, index=True)
    value: Mapped[str] = mapped_column(Text)

    def __repr__(self) -> str:
        return f"<AdminSetting(key={self.key!r})>"


class ApiSyncLog(Base):
    """Registro de cada ejecución de sincronización con la API externa."""
    __tablename__ = "api_sync_logs"

    id:               Mapped[int]           = mapped_column(Integer, primary_key=True)
    task_name:        Mapped[str]           = mapped_column(String(255), index=True)
    status:           Mapped[str]           = mapped_column(String(50), default="success", index=True)
    duration_sec:     Mapped[float]         = mapped_column(Float, default=0.0)
    rows_affected:    Mapped[int]           = mapped_column(Integer, default=0)
    error_message:    Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    created_at:       Mapped[datetime]      = mapped_column(DateTime(timezone=True), server_default=func.now(), index=True)

    def __repr__(self) -> str:
        return f"<ApiSyncLog(task_name={self.task_name!r}, status={self.status!r}, rows={self.rows_affected})>"
