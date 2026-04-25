#!/bin/bash
# deploy-staging.sh

set -e  # Salir ante cualquier error

echo "🚀 Iniciando deployment a Staging..."

# 1. Validar variables de entorno
if [ ! -f .env.prod ]; then
  echo "❌ Error: .env.prod no encontrado. Ejecuta ./generate-env.sh primero."
  exit 1
fi
source .env.prod

# 2. Construir imágenes optimizadas
echo "🔨 Construyendo imágenes Docker..."
docker-compose -f docker-compose.prod.yml build

# 3. Ejecutar migraciones de base de datos
echo "🗄️  Ejecutando migraciones Alembic (asegurando contenedor db)..."
docker-compose -f docker-compose.prod.yml up -d db
sleep 5 # Wait for db to be ready
docker-compose -f docker-compose.prod.yml run --rm backend alembic upgrade head

# 4. Refrescar vistas materializadas (importante post-migración)
echo "🔄 Refrescando vistas materializadas..."
docker-compose -f docker-compose.prod.yml exec db psql -U $DB_USER -d $DB_NAME -c "REFRESH MATERIALIZED VIEW CONCURRENTLY mv_team_h2h_detailed;" || echo "⚠️  No se pudo refrescar la vista. Probablemente esté vacía."

# 5. Levantar servicios
echo "⚡ Levantando servicios..."
docker-compose -f docker-compose.prod.yml up -d

# 6. Esperar health checks
echo "⏳ Esperando que los servicios estén saludables..."
sleep 15

# 7. Validar endpoints críticos
echo "🔍 Validando backend health..."
curl -f http://localhost:8000/api/v1/health || { echo "❌ Backend health check failed"; exit 1; }

echo "✅ Deployment a Staging completado exitosamente!"
echo "🌐 Accede a tu dashboard"
