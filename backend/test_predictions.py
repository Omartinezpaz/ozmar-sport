
import asyncio
import logging
from app.workers.prediction_tasks import generate_daily_predictions

# Configurar logging básico
logging.basicConfig(level=logging.INFO)

def main():
    print("Iniciando prueba de generación de predicciones (Síncrono)...")
    try:
        # Llamamos a la función síncrona (que internamente maneja el loop)
        count = generate_daily_predictions(limit=5)
        print(f"RESULTADO: Se generaron {count} predicciones")
    except Exception as e:
        print(f"ERROR: {e}")

if __name__ == "__main__":
    main()
