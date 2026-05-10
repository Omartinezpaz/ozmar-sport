from contextlib import contextmanager
from psycopg2 import pool
from app.config import settings
import logging

logger = logging.getLogger(__name__)

def get_db_pool():
    """
    Crea un pool de conexiones síncronas usando psycopg2.
    """
    db_url = settings.DATABASE_URL
    if db_url.startswith("postgresql+asyncpg://"):
        db_url = db_url.replace("postgresql+asyncpg://", "postgresql://")
    
    return pool.SimpleConnectionPool(
        1, 20,
        dsn=db_url
    )

@contextmanager
def get_db_connection(db_pool: pool.SimpleConnectionPool):
    """
    Context manager para obtener y liberar conexiones del pool de forma segura.
    """
    conn = db_pool.getconn()
    try:
        yield conn
    except Exception as e:
        logger.error(f"Error en la conexión a la base de datos: {e}")
        conn.rollback()
        raise
    finally:
        db_pool.putconn(conn)
