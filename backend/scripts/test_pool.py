
import sys
import os
import time
from psycopg2 import pool

# Agregar el directorio backend al path
sys.path.append(os.getcwd())

from app.config import settings

db_url = settings.DATABASE_URL
if db_url.startswith("postgresql+asyncpg://"):
    db_url = db_url.replace("postgresql+asyncpg://", "postgresql://")

print(f"Probando SimpleConnectionPool con {db_url}...")
start = time.time()
try:
    p = pool.SimpleConnectionPool(1, 5, dsn=db_url)
    print(f"Pool creado en {time.time() - start:.2f} segundos")
    conn = p.getconn()
    print(f"Conexión obtenida en {time.time() - start:.2f} segundos")
    p.putconn(conn)
except Exception as e:
    print(f"Error: {e}")
