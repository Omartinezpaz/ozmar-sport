# backend/app/models/federation.py
from typing import Optional
from sqlalchemy import String, Integer, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database import Base

class Federation(Base):
    __tablename__ = "federations"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    short_name: Mapped[Optional[str]] = mapped_column(String(20))
    logo_url: Mapped[Optional[str]] = mapped_column(String(500))
    country_id: Mapped[Optional[int]] = mapped_column(ForeignKey("countries.id"))
    type: Mapped[Optional[str]] = mapped_column(String(50))  # FIFA, UEFA, etc.

    # Relaciones
    competitions = relationship("Competition", back_populates="federation")
