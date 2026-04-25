# backend/app/database.py
"""Configuración de conexión a PostgreSQL con SQLAlchemy 2.0 async"""

from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine, async_sessionmaker
from sqlalchemy.orm import DeclarativeBase, declared_attr
from sqlalchemy import MetaData, NullPool
import os

# Naming convention para índices y claves foráneas (mejor compatibilidad con Alembic)
metadata = MetaData(
    naming_convention={
        "ix": "ix_%(column_0_label)s",
        "uq": "uq_%(table_name)s_%(column_0_name)s",
        "ck": "ck_%(table_name)s_%(constraint_name)s",
        "fk": "fk_%(table_name)s_%(column_0_name)s_%(referred_table_name)s",
        "pk": "pk_%(table_name)s",
    }
)


class Base(DeclarativeBase):
    """Clase base para todos los modelos SQLAlchemy"""
    metadata = metadata
    
    @declared_attr.directive
    def __tablename__(cls) -> str:
        """Genera nombres de tabla en plural automáticamente"""
        return cls.__name__.lower() + "s"


from app.config import settings

# Configuración del engine async
DATABASE_URL = settings.DATABASE_URL

engine = create_async_engine(
    DATABASE_URL,
    echo=os.getenv("APP_ENV") == "development",  # Log SQL en dev
    pool_pre_ping=True,  # Verificar conexión antes de usar
    poolclass=NullPool,  # Evita conflictos entre loops en Celery
)

# Session factory para usar en toda la app
async_session_maker = async_sessionmaker(
    engine,
    class_=AsyncSession,
    expire_on_commit=False,  # Mejor para async
    autoflush=False,
)


# Dependencia para FastAPI (inyección de sesión)
async def get_db() -> AsyncSession:
    """Dependencia para obtener sesión de DB en endpoints FastAPI"""
    async with async_session_maker() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()