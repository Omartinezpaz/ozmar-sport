# backend/app/models/world_cup.py
"""Modelo especializado para las Quinielas del Mundial 2026 - Versión Zen Elite"""
from datetime import datetime
# pyrefly: ignore [missing-import]
from sqlalchemy import String, Integer, ForeignKey, Float, Index, DateTime, Boolean, Text
# pyrefly: ignore [missing-import]
from sqlalchemy.dialects.postgresql import JSONB
# pyrefly: ignore [missing-import]
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func
from typing import List, Optional

from app.database import Base

class WorldCupPool(Base):
    """
    Representa un grupo social o liga privada de quiniela para el Mundial.
    Los usuarios se unen a estos 'Pools' para competir entre amigos.
    """
    __tablename__ = "world_cup_pools_groups"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
    description: Mapped[Optional[str]] = mapped_column(Text)
    
    owner_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    invite_code: Mapped[str] = mapped_column(String(20), unique=True, index=True)
    
    is_private: Mapped[bool] = mapped_column(Boolean, default=True)
    max_members: Mapped[int] = mapped_column(Integer, default=100)
    
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    
    # Relaciones
    owner = relationship("User", back_populates="owned_wc_pools")
    members = relationship("WorldCupPoolMember", back_populates="pool", cascade="all, delete-orphan")
    
class WorldCupPoolMember(Base):
    """Vínculo entre usuarios y pools privados"""
    __tablename__ = "world_cup_pool_members"
    
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    pool_id: Mapped[int] = mapped_column(ForeignKey("world_cup_pools_groups.id", ondelete="CASCADE"), nullable=False)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    
    joined_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    total_points: Mapped[int] = mapped_column(Integer, default=0, index=True)
    tiebreaker_error: Mapped[float] = mapped_column(Float, default=0.0, index=True)
    
    # Estado del bracket (orden de grupos, mejores terceros)
    bracket_data: Mapped[Optional[dict]] = mapped_column(JSONB, nullable=True)
    
    pool = relationship("WorldCupPool", back_populates="members")
    user = relationship("User", back_populates="wc_pool_memberships")

    __table_args__ = (
        Index("idx_wc_pool_user_unique", "pool_id", "user_id", unique=True),
    )

class WorldCupPrediction(Base):
    """
    Predicciones individuales de los usuarios para partidos del mundial.
    Estas predicciones alimentan todos los pools donde participe el usuario.
    """
    __tablename__ = "world_cup_predictions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    match_id: Mapped[int] = mapped_column(ForeignKey("matches.id", ondelete="CASCADE"), nullable=False, index=True)
    
    home_score: Mapped[int] = mapped_column(Integer, nullable=False)
    away_score: Mapped[int] = mapped_column(Integer, nullable=False)
    penalty_winner_id: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    
    points: Mapped[int] = mapped_column(Integer, default=0, index=True)
    is_settled: Mapped[bool] = mapped_column(Boolean, default=False, index=True)
    
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    user = relationship("User", back_populates="wc_predictions")
    match = relationship("Match", back_populates="wc_predictions")

    __table_args__ = (
        Index("idx_wc_prediction_user_match", "user_id", "match_id", unique=True),
    )
class WorldCupUserBracket(Base):
    """
    Representa el bracket 'global' o principal de un usuario.
    Permite persistir sus predicciones sin depender de un pool específico.
    """
    __tablename__ = "world_cup_user_brackets"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False, unique=True, index=True)
    
    # Estado del bracket (orden de grupos, mejores terceros, predicciones de eliminatorias)
    bracket_data: Mapped[dict] = mapped_column(JSONB, nullable=False, default=dict)
    
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    
    user = relationship("User", back_populates="wc_bracket")

    def __repr__(self) -> str:
        return f"<WorldCupUserBracket(user_id={self.user_id})>"
