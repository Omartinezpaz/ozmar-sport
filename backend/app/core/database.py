# backend/app/core/database.py
"""
Utilidades de conexión síncrona para procesos de fondo y ML.
"""
from psycopg2 import pool
from app.config import settings
import urllib.parse

def get_db_pool():
    """
    Crea un pool de conexiones síncronas usando psycopg2.
    """
    # Extraer parámetros de la URL asyncpg (si es necesario)
    db_url = settings.DATABASE_URL
    if db_url.startswith("postgresql+asyncpg://"):
        db_url = db_url.replace("postgresql+asyncpg://", "postgresql://")
    
    # Manejar URL opcionalmente o usar parámetros directos
    # settings.DATABASE_URL suele ser: postgresql+asyncpg://user:pass@host:port/db
    
    return pool.SimpleConnectionPool(
        1, 20,
        dsn=db_url
    )
