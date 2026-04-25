
import sys
import os
import time

# Agregar el directorio backend al path
sys.path.append(os.getcwd())

print("Intentando importar engine desde app.ml.hybrid_engine...")
start = time.time()
try:
    from app.ml.hybrid_engine import engine
    print(f"Importación exitosa en {time.time() - start:.2f} segundos")
except Exception as e:
    print(f"Error en importación después de {time.time() - start:.2f} segundos: {e}")
