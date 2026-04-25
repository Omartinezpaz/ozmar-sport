# OZMAR-SPORT-DEPORTES - Makefile

.PHONY: help build up down restart logs ps shell-backend shell-db migrate makemigrations test celery-logs

help:
	@echo "Comandos disponibles:"
	@echo "  make build          - Construir imágenes de Docker"
	@echo "  make up             - Levantar servicios en segundo plano"
	@echo "  make down           - Detener y eliminar contenedores"
	@echo "  make restart        - Reiniciar contenedores"
	@echo "  make logs           - Ver logs en tiempo real"
	@echo "  make ps             - Ver estado de los contenedores"
	@echo "  make shell-backend  - Entrar al shell del backend"
	@echo "  make migrate        - Aplicar migraciones de Alembic"
	@echo "  make makemigrations - Generar nueva migración (ej: make makemigrations m='mensaje')"
	@echo "  make test           - Ejecutar tests"
	@echo "  make celery-logs    - Ver logs de los workers de Celery"

build:
	docker-compose build

up:
	docker-compose up -d

down:
	docker-compose down

restart:
	docker-compose restart

logs:
	docker-compose logs -f

ps:
	docker-compose ps

shell-backend:
	docker-compose exec backend bash

shell-db:
	docker-compose exec postgres psql -U ozmar -d ozmar_sport

migrate:
	docker-compose exec backend alembic upgrade head

makemigrations:
	docker-compose exec backend alembic revision --autogenerate -m "$(m)"

test:
	docker-compose exec backend pytest

celery-logs:
	docker-compose logs -f celery_worker celery_beat
