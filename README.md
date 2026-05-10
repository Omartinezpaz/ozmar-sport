# ⚽ OZMAR-SPORT: Predicciones Deportivas Pro

OZMAR-SPORT es una plataforma de alto rendimiento para predicciones deportivas impulsada por IA.

> 📚 **Onboarding para Desarrolladores:** Por favor, lee la [Arquitectura y Estructura del Proyecto](docs/ARQUITECTURA_Y_ESTRUCTURA_DEL_PROYECTO.md) para conocer las capas, responsabilidades y convenciones del monorepo.

## 🚀 Arquitectura del Sistema
- **Frontend**: Next.js 14, Tailwind CSS, Shadcn/UI (Optimizado para SEO y Performance).
- **Backend API**: FastAPI, SQLAlchemy 2.0 (Motores de IA y Gestión de Quinielas).
- **IA Engine**: Python/Scikit-Learn (Predicciones basadas en datos históricos y tiempo real).
- **Bot Telegram**: Aiogram 3 (Interfaz de usuario rápida y notificaciones push).
- **Base de Datos**: PostgreSQL + Redis (Caché de alta velocidad).

## 🛠️ Instalación Rápida
```bash
git clone https://github.com/ozmar/ozmar-sport-deportes.git
cd ozmar-sport-deportes
cp .env.example .env
docker-compose up -d
```

## 🐳 Infraestructura (Docker)
Debido a conflictos comunes en entornos Windows, se han mapeado los siguientes puertos:
- **PostgreSQL**: `5433` (Host) -> `5432` (Container)
- **Redis**: `6380` (Host) -> `6379` (Container)
- **Backend API**: `8000` -> `8000`
- **Frontend**: `3000` -> `3000`
- **Ollama**: `11435` -> `11434`

## 📋 Mantenimiento y Comandos Útiles
- **Logs**: `docker compose logs -f [service]`
- **Migraciones Manuales**: `docker exec -it ozmar-backend python run_migrations.py`
- **Reset DB**: `docker compose down -v && docker compose up -d`
- **Verificar Salud**: `docker compose ps`

## 🎮 Características Clave
- **Gamificación**: Niveles, XP y Badges coleccionables.
- **Viralidad**: Sistema de referidos y Social Sharing dinámico.
- **IA**: Motor de predicción con 78%+ de precisión histórica (Dixon-Coles + XGBoost).
- **Speed**: Caché Redis y carga progresiva de imágenes.
