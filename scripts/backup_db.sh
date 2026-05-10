#!/bin/sh
# scripts/backup_db.sh

# ==============================================================================
# OZMAR-SPORT - Script de Backup de Base de Datos
# ==============================================================================
# Este script realiza un volcado comprimido de la base de datos PostgreSQL/TimescaleDB
# y mantiene una rotación de los últimos N backups para optimizar espacio.
# ==============================================================================

# Variables de configuración (pueden ser sobreescritas por env vars)
BACKUP_DIR="/backups"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="${BACKUP_DIR}/db_backup_${TIMESTAMP}.sql.gz"
MAX_BACKUPS=7

echo "------------------------------------------------------------"
echo "[$(date)] Iniciando backup de la base de datos..."

# Asegurar que el directorio de backup existe
mkdir -p "${BACKUP_DIR}"

# Ejecutar pg_dump
# Usamos PGPASSWORD para autenticación no interactiva
export PGPASSWORD="${POSTGRES_PASSWORD}"
pg_dump -h "${POSTGRES_HOST:-postgres}" -U "${POSTGRES_USER}" "${POSTGRES_DB}" | gzip > "${BACKUP_FILE}"

if [ $? -eq 0 ]; then
    echo "[$(date)] Backup creado exitosamente: ${BACKUP_FILE}"
    
    # Rotación de backups: Mantener solo los últimos N
    echo "[$(date)] Verificando rotación de backups antiguos (Límite: ${MAX_BACKUPS})..."
    
    TOTAL_BACKUPS=$(ls -1 "${BACKUP_DIR}"/db_backup_*.sql.gz 2>/dev/null | wc -l)
    
    if [ "$TOTAL_BACKUPS" -gt "$MAX_BACKUPS" ]; then
        BACKUPS_TO_DELETE=$((TOTAL_BACKUPS - MAX_BACKUPS))
        echo "[$(date)] Se encontraron ${TOTAL_BACKUPS} backups. Eliminando los ${BACKUPS_TO_DELETE} más antiguos..."
        
        # Listar por tiempo (el más viejo primero), tomar los primeros N a borrar
        ls -1tr "${BACKUP_DIR}"/db_backup_*.sql.gz | head -n "$BACKUPS_TO_DELETE" | xargs rm -f
        
        echo "[$(date)] Rotación completada."
    else
        echo "[$(date)] No se requiere rotación (${TOTAL_BACKUPS}/${MAX_BACKUPS} backups)."
    fi
else
    echo "[$(date)] ERROR: Falló la creación del backup."
    exit 1
fi

echo "[$(date)] Proceso de backup finalizado con éxito."
echo "------------------------------------------------------------"
