#!/bin/bash
# generate-env.sh - Generador seguro de variables de entorno para Producción/Staging

set -e

ENV_FILE=".env.prod"

if [ -f "$ENV_FILE" ]; then
    echo "⚠️  El archivo $ENV_FILE ya existe. Haz un backup manual o bórralo si quieres regenerar todo."
    exit 1
fi

echo "🔐 Generando claves de seguridad criptográficas..."

# Generar contraseñas seguras usando OpenSSL (o urandom si openssl no está en la path de windows/bash)
if command -v openssl >/dev/null 2>&1; then
    DB_PASS=$(openssl rand -hex 16)
    JWT_SECRET=$(openssl rand -hex 32)
else
    DB_PASS=$(head -c 16 /dev/urandom | xxd -p | tr -d '\n')
    JWT_SECRET=$(head -c 32 /dev/urandom | xxd -p | tr -d '\n')
fi

# Variables por defecto
DB_USER="ozmar_prod_user"
DB_NAME="ozmar_prod"

cat <<EOF > $ENV_FILE
# ==============================================================
# ⚠️ OZMAR SPORT - VARIABLES DE ENTORNO SEGURAS (STAGING/PROD)
# ⚠️ GENERADO AUTOMÁTICAMENTE: $(date)
# ⚠️ ¡NUNCA HAGAS COMMIT DE ESTE ARCHIVO!
# ==============================================================

# -----------------
# 🗄️ Base de Datos
# -----------------
DB_USER=$DB_USER
DB_PASS=$DB_PASS
DB_HOST=db
DB_PORT=5432
DB_NAME=$DB_NAME

# -----------------
# 🔐 Seguridad API
# -----------------
# Clave maestra para firmar tokens JWT. ¡Guárdala bien!
JWT_SECRET=$JWT_SECRET
JWT_EXPIRE_MINUTES=1440
REFRESH_TOKEN_EXPIRE_DAYS=7

# -----------------
# 🌐 Red & CORS
# -----------------
# Define aquí el dominio donde estará alojado el frontend
FRONTEND_URL=https://staging.ozmarsport.com
# Define el dominio del backend
API_URL=https://staging-api.ozmarsport.com/api/v1
# Lista separada por comas de orígenes permitidos
CORS_ORIGINS=https://staging.ozmarsport.com,http://localhost:3000

# -----------------
# ⚙️ Configuración
# -----------------
ENVIRONMENT=staging
LOG_LEVEL=INFO

EOF

chmod 600 $ENV_FILE

echo "✅ ¡$ENV_FILE generado exitosamente!"
echo "👉 Revisa el archivo para asegurarte de que los dominios en FRONTEND_URL coinciden con tu setup real."
