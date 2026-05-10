import os
import sys
from pathlib import Path

# Agregar el directorio raíz al path para importar app
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "../..")))

from app.ml.hybrid_engine import get_hybrid_engine

def verify():
    print("[BUSCAR] Verificando carga del modelo hibrido...")
    engine = get_hybrid_engine()
    
    if engine.model:
        print(f"[OK] Modelo cargado exitosamente.")
        print(f"[VERSION] Version: {engine.version_tag}")
        print(f"[FEATURES] Features ({len(engine.feature_names)}): {engine.feature_names[:5]}...")
    else:
        print("[FAIL] El modelo no se cargo. Usando fallback (Dixon-Coles solo).")
        
if __name__ == "__main__":
    verify()
