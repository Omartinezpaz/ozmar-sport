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
        # Try to decode the error message if it's a byte string or has weird chars
        try:
            msg = str(e).encode('utf-8').decode('utf-8')
            print(f"Error connecting to the database (sync): {msg}")
        except:
            print(f"Error connecting to the database (sync) [raw]: {repr(e)}")

if __name__ == "__main__":
    check_db_sync()
