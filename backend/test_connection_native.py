
import psycopg2
import os
from dotenv import load_dotenv

load_dotenv()

def test_conn():
    try:
        # Extraer parámetros de la URL o usar los individuales
        user = os.getenv("POSTGRES_USER")
        password = os.getenv("POSTGRES_PASSWORD")
        db = os.getenv("POSTGRES_DB")
        host = "localhost"
        port = "5432"
        
        print(f"Intentando conectar a {host}:{port}...")
        conn = psycopg2.connect(
            dbname=db,
            user=user,
            password=password,
            host=host,
            port=port
        )
        print("✅ Conexión exitosa con psycopg2!")
        conn.close()
    except Exception as e:
        print(f"❌ Error de conexión: {e}")

if __name__ == "__main__":
    test_conn()
