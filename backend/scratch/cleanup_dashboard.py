import psycopg2
from psycopg2.extras import RealDictCursor
import os
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

DATABASE_URL = os.getenv('DATABASE_URL', 'postgresql://postgres:postgres@db:5432/ozmar_sport')

def cleanup():
    db_url = DATABASE_URL.replace('+asyncpg', '')
    conn = psycopg2.connect(db_url)
    conn.autocommit = True
    try:
        with conn.cursor() as cur:
            # 1. Borrar predicciones dummy (v1.0.0 con el fallback 1-1)
            # El fallback 1-1 suele tener home_win_prob=0.398 o similar
            logger.info("Borrando predicciones dummy (v1.0.0)...")
            cur.execute("DELETE FROM predictions WHERE model_version = 'v1.0.0'")
            deleted_preds = cur.rowcount
            logger.info(f"Predicciones borradas: {deleted_preds}")

            # 2. Borrar partidos de competiciones "Unknown"
            logger.info("Identificando competiciones desconocidas...")
            cur.execute("SELECT id FROM competitions WHERE name LIKE '%Unknown%' OR name = 'Unknown'")
            unknown_comp_ids = [row[0] for row in cur.fetchall()]
            
            if unknown_comp_ids:
                logger.info(f"Borrando partidos de {len(unknown_comp_ids)} competiciones desconocidas...")
                # Primero borrar predicciones asociadas
                cur.execute("DELETE FROM predictions WHERE match_id IN (SELECT id FROM matches WHERE competition_id = ANY(%s))", (unknown_comp_ids,))
                # Luego los partidos
                cur.execute("DELETE FROM matches WHERE competition_id = ANY(%s)", (unknown_comp_ids,))
                deleted_matches = cur.rowcount
                logger.info(f"Partidos borrados: {deleted_matches}")
                
                # Opcional: borrar las competiciones mismas
                cur.execute("DELETE FROM competitions WHERE id = ANY(%s)", (unknown_comp_ids,))
                logger.info(f"Competiciones desconocidas borradas: {cur.rowcount}")

            # 3. Verificar qué queda
            logger.info("\n--- Resumen Final ---")
            cur.execute("SELECT COUNT(*) FROM matches")
            total_matches = cur.fetchone()[0]
            logger.info(f"Total partidos restantes: {total_matches}")

            cur.execute("SELECT COUNT(*) FROM predictions WHERE model_version = 'v2.1-real-odds'")
            real_preds = cur.fetchone()[0]
            logger.info(f"Predicciones reales (v2.1): {real_preds}")

            cur.execute("SELECT c.name, COUNT(m.id) FROM matches m JOIN competitions c ON m.competition_id = c.id GROUP BY c.name")
            for name, count in cur.fetchall():
                logger.info(f"Liga: {name} - Partidos: {count}")

    except Exception as e:
        logger.error(f"Error durante cleanup: {e}")
    finally:
        conn.close()

if __name__ == "__main__":
    cleanup()
