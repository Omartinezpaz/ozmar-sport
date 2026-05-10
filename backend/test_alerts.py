
import asyncio
import logging
from app.workers.prediction_tasks import scan_value_bet_alerts

# Configurar logging
logging.basicConfig(level=logging.INFO)

def main():
    print("Iniciando escaneo de alertas de Value Bet...")
    try:
        # Llamamos a la función síncrona
        scan_value_bet_alerts()
        print("Escaneo completado.")
    except Exception as e:
        print(f"ERROR: {e}")

if __name__ == "__main__":
    main()
