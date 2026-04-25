from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, Float, JSON, Text
from sqlalchemy.orm import relationship, Mapped, mapped_column
from sqlalchemy.sql import func
from app.database import Base
from datetime import datetime, timezone
from typing import Optional, List

class PromptVersion(Base):
    __tablename__ = "prompt_versions"
    
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    type: Mapped[str] = mapped_column(String(50)) # 1x2, value_bet, etc.
    version: Mapped[str] = mapped_column(String(20))
    template: Mapped[str] = mapped_column(Text)
    model_config: Mapped[dict] = mapped_column(JSON) # {model, temp, etc}
    is_active: Mapped[bool] = mapped_column(Boolean, default=False)
    
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

class ExplanationRating(Base):
    __tablename__ = "explanation_ratings"
    
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    prediction_id: Mapped[int] = mapped_column(Integer, index=True) # ID de la predicción explicada
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    
    prompt_version_id: Mapped[int] = mapped_column(ForeignKey("prompt_versions.id"))
    
    clarity_score: Mapped[int] = mapped_column(Integer) # 1-5
    usefulness_score: Mapped[int] = mapped_column(Integer) # 1-5
    feedback_text: Mapped[Optional[str]] = mapped_column(Text)
    
    timestamp: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

class ABTest(Base):
    __tablename__ = "ab_tests"
    
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    test_id: Mapped[str] = mapped_column(String(100), unique=True)
    type: Mapped[str] = mapped_column(String(50))
    
    variant_a_id: Mapped[int] = mapped_column(ForeignKey("prompt_versions.id"))
    variant_b_id: Mapped[int] = mapped_column(ForeignKey("prompt_versions.id"))
    
    split_ratio: Mapped[int] = mapped_column(Integer, default=50) # % para B
    status: Mapped[str] = mapped_column(String(20), default="running") # running, completed
    
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
