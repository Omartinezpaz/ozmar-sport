# ==========================================
# Makefile — OZMAR-SPORT-DEPORTES
# Comandos para desarrollo y operaciones
# ==========================================

.PHONY: help up down restart logs migrate seed test clean build prod

# --- Ayuda ---
help:
@echo "🎯 OZMAR-SPORT-DEPORTES — Comandos disponibles:"
@echo ""
@echo "📦 Infraestructura:"
@echo "  make up          # Levantar todos los servicios (dev)"
@echo "  make down        # Detener y eliminar contenedores"
@echo "  make restart     # Reiniciar todos los servicios"
@echo "  make logs        # Ver logs en tiempo real"
@echo "  make logs-backend # Logs solo del backend"
@echo "  make logs-frontend # Logs solo del frontend"
@echo ""
@echo "🗄️ Base de Datos:"
@echo "  make migrate     # Ejecutar migraciones Alembic"
@echo "  make migrate-rev # Revertir última migración"
@echo "  make seed        # Cargar datos de prueba (seed)"
@echo "  make db-shell    # Acceder a psql dentro del contenedor"
@echo "  make db-backup   # Crear backup de la DB"
@echo "  make db-restore  # Restaurar desde backup (usar: make db-restore FILE=backup.sql)"
@echo ""
@echo "🧪 Testing:"
@echo "  make test        # Ejecutar tests backend + frontend"
@echo "  make test-backend # Tests solo del backend (pytest)"
@echo "  make test-frontend # Tests solo del frontend (jest)"
@echo "  make lint        # Ejecutar linters (ruff + eslint)"
@echo "  make typecheck   # Verificar tipos (mypy + tsc)"
@echo ""
@echo "🔧 Desarrollo:"
@echo "  make shell-backend # Acceder a shell del backend"
@echo "  make shell-frontend # Acceder a shell del frontend"
@echo "  make alembic-new NAME=nombre_migracion # Crear nueva migración"
@echo "  make ollama-pull MODEL=mistral:7b # Descargar modelo Ollama"
@echo ""
@echo "🚀 Producción:"
@echo "  make build       # Construir imágenes Docker (prod)"
@echo "  make prod-up     # Levantar stack en producción"
@echo "  make prod-down   # Detener stack en producción"
@echo ""
@echo "🧹 Limpieza:"
@echo "  make clean       # Eliminar volúmenes, caché y archivos temporales"
@echo "  make prune       # Docker prune (cuidado: elimina imágenes no usadas)"

# --- Infraestructura ---
up:
@echo "🚀 Levantando servicios en modo desarrollo..."
docker compose up -d

down:
@echo "🛑 Deteniendo servicios..."
docker compose down

restart: down up

logs:
docker compose logs -f

logs-backend:
docker compose logs -f backend celery_worker celery_beat

logs-frontend:
docker compose logs -f frontend

# --- Base de Datos ---
migrate:
@echo "🔄 Ejecutando migraciones Alembic..."
docker compose exec backend alembic upgrade head

migrate-rev:
@echo "⬅️ Revertiendo última migración..."
docker compose exec backend alembic downgrade -1

seed:
@echo "🌱 Cargando datos de prueba..."
docker compose exec backend python -m scripts.seed_data

db-shell:
@echo "🐘 Conectando a PostgreSQL..."
docker compose exec postgres psql -U $${POSTGRES_USER:-ozmar} -d $${POSTGRES_DB:-ozmar_sport}

db-backup:
@echo "💾 Creando backup de la base de datos..."
@mkdir -p backups
docker compose exec postgres pg_dump -U $${POSTGRES_USER:-ozmar} $${POSTGRES_DB:-ozmar_sport} > backups/backup_$(shell date +%Y%m%d_%H%M%S).sql

db-restore:
ifndef FILE
$(error FILE no está definido. Uso: make db-restore FILE=backup.sql)
endif
@echo "♻️ Restaurando desde $(FILE)..."
docker compose exec -T postgres psql -U $${POSTGRES_USER:-ozmar} -d $${POSTGRES_DB:-ozmar_sport} < $(FILE)

# --- Testing ---
test: test-backend test-frontend

test-backend:
@echo "🧪 Ejecutando tests del backend..."
docker compose exec backend pytest -v --cov=app

test-frontend:
@echo "🧪 Ejecutando tests del frontend..."
docker compose exec frontend npm run test

lint:
@echo "🔍 Ejecutando linters..."
docker compose exec backend ruff check app/
docker compose exec frontend npm run lint

typecheck:
@echo "✅ Verificando tipos..."
docker compose exec backend mypy app/
docker compose exec frontend npx tsc --noEmit

# --- Desarrollo ---
shell-backend:
@echo "🐍 Accediendo a shell del backend..."
docker compose exec backend bash

shell-frontend:
@echo "⚛️ Accediendo a shell del frontend..."
docker compose exec frontend bash

alembic-new:
ifndef NAME
$(error NAME no está definido. Uso: make alembic-new NAME=nombre_migracion)
endif
@echo "✨ Creando migración: $(NAME)"
docker compose exec backend alembic revision --autogenerate -m "$(NAME)"

ollama-pull:
ifndef MODEL
$(error MODEL no está definido. Uso: make ollama-pull MODEL=mistral:7b)
endif
@echo "🤖 Descargando modelo Ollama: $(MODEL)"
docker compose exec ollama ollama pull $(MODEL)

# --- Producción ---
build:
@echo "🔨 Construyendo imágenes para producción..."
docker compose -f docker-compose.prod.yml build

prod-up:
@echo "🚀 Levantando stack en producción..."
docker compose -f docker-compose.prod.yml up -d

prod-down:
@echo "🛑 Deteniendo stack en producción..."
docker compose -f docker-compose.prod.yml down

# --- Limpieza ---
clean:
@echo "🧹 Limpiando archivos temporales y volúmenes..."
-docker compose down -v
-rm -rf backend/__pycache__ backend/app/__pycache__ backend/app/*/__pycache__
-rm -rf frontend/.next frontend/node_modules
-rm -rf ai_engine/__pycache__ ai_engine/engine/__pycache__
-rm -rf telegram_bot/__pycache__ telegram_bot/bot/__pycache__
@echo "✅ Limpieza completada."

prune:
@echo "⚠️ Ejecutando docker prune (elimina imágenes no usadas)..."
docker system prune -f
