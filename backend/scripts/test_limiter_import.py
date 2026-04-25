
import sys
import os
import time

# Agregar el directorio backend al path
sys.path.append(os.getcwd())

print("Intentando importar limiter desde app.core.security...")
start = time.time()
try:
    from app.core.security import limiter
    print(f"Importación exitosa en {time.time() - start:.2f} segundos")
except Exception as e:
    print(f"Error en importación después de {time.time() - start:.2f} segundos: {e}")
