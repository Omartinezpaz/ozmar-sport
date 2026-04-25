#!/bin/bash
# ==========================================
# SETUP AUTOMÁTICO OZMAR-SPORT (PRODUCCIÓN)
# ==========================================

echo "🚀 Iniciando despliegue de OZMAR-SPORT..."

# 1. Verificar dependencias
if ! [ -x "$(command -v docker)" ]; then
  echo "❌ Error: Docker no está instalado." >&2
  exit 1
fi

# 2. Configurar variables de entorno
if [ ! -f .env ]; then
  echo "📝 Creando archivo .env desde template..."
  cp .env.example .env
  echo "⚠️ ¡IMPORTANTE! Edita el archivo .env con tus credenciales de producción."
fi

# 3. Levantar la infraestructura
echo "🐳 Levantando contenedores..."
docker compose -f docker-compose.yml up -d --build

# 4. Aplicar migraciones
echo "🗄️ Aplicando migraciones de base de datos..."
docker compose exec backend alembic upgrade head

# 5. Cargar datos iniciales (Seed)
echo "🌱 Cargando datos básicos del sistema..."
docker compose exec backend python scripts/seed_db.py

echo "✅ OZMAR-SPORT está en línea!"
echo "🌐 Frontend: http://localhost:3000"
echo "🔌 Backend API: http://localhost:8000/docs"
echo "🤖 Telegram Bot: Configurado y listo."
