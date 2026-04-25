
import sys
import os
import time

# Agregar el directorio backend al path
sys.path.append(os.getcwd())

print("Intentando importar settings desde app.config...")
start = time.time()
try:
    from app.config import settings
    print(f"Importación exitosa en {time.time() - start:.2f} segundos")
    print(f"DATABASE_URL: {settings.DATABASE_URL}")
    print(f"REDIS_URL: {settings.REDIS_URL}")
except Exception as e:
    print(f"Error en importación después de {time.time() - start:.2f} segundos: {e}")
