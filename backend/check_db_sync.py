import psycopg2
import os

def check_db_sync():
    try:
        conn = psycopg2.connect(
            user='ozmar',
            password='ozmar_sport_2026',
            database='ozmar_sport',
            host='localhost',
            port=5432
        )
        print("Successfully connected to the database (sync)!")
        conn.close()
    except Exception as e:
        print(f"Error connecting to the database (sync): {e}")

if __name__ == "__main__":
    check_db_sync()
