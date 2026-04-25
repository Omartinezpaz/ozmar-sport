# backend/app/models/country.py
from typing import List, Optional
from sqlalchemy import String, Integer
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database import Base

class Country(Base):
    __tablename__ = "countries"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(100), unique=True, index=True)
    code: Mapped[str] = mapped_column(String(3), unique=True, index=True)  # ISO 3166-1 alpha-3
    flag_url: Mapped[Optional[str]] = mapped_column(String(500))

    # Relaciones
    users = relationship("User", back_populates="country")
    competitions = relationship("Competition", back_populates="country")
    teams = relationship("Team", back_populates="country")
