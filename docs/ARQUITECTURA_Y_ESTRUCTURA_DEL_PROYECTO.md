---
Versión: 1.1.0
Fecha: 2026-05-10
Stack: Next.js 14+, Python 3.11+, FastAPI, PostgreSQL, Docker
Propósito: Documentación técnica centralizada sobre la arquitectura y la distribución de trabajo.
Estado: Activo / En Desarrollo Continúo
---

# 🏗️ Arquitectura y Estructura del Proyecto: OZMAR SPORT

Este documento sirve como referencia central ("Single Source of Truth") para el equipo de desarrollo, documentando la arquitectura general del sistema, su distribución de carpetas y los roles y responsabilidades de los equipos.

---

## 1. 📐 Arquitectura Detallada del Sistema (Nivel Enterprise)

OZMAR SPORT implementa una **Arquitectura Híbrida de Microservicios Modular**, combinando la agilidad de un monorepo con la escalabilidad de servicios desacoplados.

#### Principios de Diseño Ampliados
| Principio | Implementación | Beneficio |
|-----------|---------------|-----------|
| **Separación de Responsabilidades** | Frontend (UI/UX), Backend (API/Domain), AI Engine (ML/Processing), Bot (Async Comms) | Desarrollo paralelo sin bloqueos |
| **Async-First + Event-Driven** | FastAPI async, Celery/RQ para tareas pesadas, Redis Pub/Sub para eventos | Alto throughput y baja latencia |
| **Type-Safe End-to-End** | Pyrefly (backend) + TypeScript strict (frontend) + Pydantic (contratos) | Menos bugs en producción, refactor seguro |
| **Configuración Externalizada** | `.env` por entorno + `pydantic-settings` + validación en startup | 12-Factor App, despliegues consistentes |
| **Observabilidad Nativa** | Logging estructurado, health checks, métricas Prometheus-ready | Debugging rápido, monitoreo proactivo |
| **Seguridad por Capas** | JWT + HttpOnly cookies, rate limiting, input validation, secrets en env | Protección contra vectores comunes |

#### Diagrama de Arquitectura Completo (Mermaid)

```mermaid
flowchart TD
    %% === CAPA CLIENTE ===
    subgraph Clientes["🌐 Capa Cliente"]
        direction TB
        WebApp["🖥️ Web App<br/>(Next.js 14 + App Router)"]
        AdminPanel["🔧 Admin Panel<br/>(React + Shadcn)"]
        TelegramBot["🤖 Telegram Bot<br/>(Aiogram 3 Async)"]
        MobilePWA["📱 PWA Mobile<br/>(Installable)"]
    end

    %% === CAPA DE RED / ENTRY POINT ===
    subgraph Red["🔌 Capa de Red & Entry Point"]
        direction TB
        CDN["🌍 CDN / Cloudflare<br/>(Cache estático, DDoS)"]
        Nginx["🔄 Nginx Reverse Proxy<br/>(SSL, Rate Limiting, Routing)"]
        WAF["🛡️ WAF Rules<br/>(SQLi, XSS, Bot Protection)"]
    end

    %% === CAPA API & BUSINESS LOGIC ===
    subgraph Backend["⚙️ Capa API & Business Logic"]
        direction TB
        AuthSvc["🔐 Auth Service<br/>(JWT, OAuth2, Roles)"]
        CoreAPI["📦 Core API<br/>(FastAPI + Pydantic)"]
        AnalyticsAPI["📊 Analytics API<br/>(Métricas en tiempo real)"]
        StrategyAPI["🎯 Strategy Engine API<br/>(Recomendaciones tácticas)"]
        CMS_API["📝 CMS API<br/>(Contenido dinámico)"]
        Webhooks["🔗 Webhook Handler<br/>(Stripe, Sports Data Providers)"]
    end

    %% === CAPA PROCESAMIENTO ASÍNCRONO ===
    subgraph Async["⚡ Capa de Procesamiento Asíncrono"]
        direction TB
        QueueMgr["📨 Queue Manager<br/>(Redis Streams / Celery Beat)"]
        MLWorker["🧠 ML Worker<br/>(Predicciones, xG, ELO)"]
        DataIngest["📥 Data Ingestion Worker<br/>(Scraping, APIs externas)"]
        NotificationSvc["🔔 Notification Service<br/>(Email, Push, Telegram)"]
        ReportGen["📄 Report Generator<br/>(PDF, CSV exports)"]
    end

    %% === CAPA DE DATOS ===
    subgraph Datos["💾 Capa de Datos Persistente"]
        direction TB
        PostgreSQL[("🐘 PostgreSQL Primary<br/>(Users, Matches, Analytics)")]
        RedisCache[("⚡ Redis Cache<br/>(Sessions, API Responses)")]
        RedisQueue[("📨 Redis Queue<br/>(Task Broker, Pub/Sub)")]
        ObjectStore[("📁 Object Storage<br/>(Logs, Assets, Backups)")]
        VectorDB[("🔍 Vector DB<br/>(Embeddings para RAG/LLM)")]
    end

    %% === CAPA EXTERNA / INTEGRACIONES ===
    subgraph Externos["🌍 Integraciones Externas"]
        direction TB
        SportsAPIs["⚽ Sports Data Providers<br/>(Sportradar, API-Football)"]
        PaymentGW["💳 Payment Gateway<br/>(Stripe, PayPal)"]
        LLMProvider["🤖 LLM Provider<br/>(Ollama local / Cloud)"]
        Monitoring["📈 Monitoring Stack<br/>(Prometheus, Grafana)"]
    end

    %% === FLUJOS PRINCIPALES ===
    %% Cliente → Red
    WebApp & AdminPanel & MobilePWA -->|HTTPS + CORS| CDN
    TelegramBot -->|Webhooks + Polling| Nginx
    CDN -->|Cache Hit/Miss| Nginx
    Nginx -->|WAF Filter| WAF
    WAF -->|Proxy Pass /api| Backend
    WAF -->|Proxy Pass /ws| Backend

    %% Backend → Servicios internos
    CoreAPI <--> AuthSvc
    CoreAPI <--> AnalyticsAPI
    CoreAPI <--> StrategyAPI
    CoreAPI <--> CMS_API
    Webhooks --> CoreAPI

    %% Backend → Datos
    AuthSvc & CoreAPI & AnalyticsAPI & StrategyAPI & CMS_API <-->|SQLAlchemy Async| PostgreSQL
    CoreAPI & AnalyticsAPI <-->|Cache-Aside| RedisCache
    CoreAPI -->|Enqueue Tasks| RedisQueue

    %% Async Processing
    RedisQueue -->|Dequeue| MLWorker & DataIngest & NotificationSvc & ReportGen
    MLWorker <-->|Read Features / Write Results| PostgreSQL
    MLWorker <-->|Embeddings Cache| VectorDB
    DataIngest -->|Raw Data| PostgreSQL
    NotificationSvc -->|Alerts| TelegramBot
    ReportGen -->|Export Files| ObjectStore

    %% Externos
    DataIngest -->|Fetch| SportsAPIs
    CoreAPI -->|Process Payments| PaymentGW
    StrategyAPI -->|Prompt Completion| LLMProvider
    Backend & Async -->|Metrics Export| Monitoring

    %% === ESTILOS VISUALES ===
    classDef client fill:#3b82f6,stroke:#1d4ed8,color:white,stroke-width:2px
    classDef red fill:#06b6d4,stroke:#0891b2,color:white,stroke-width:2px
    classDef backend fill:#10b981,stroke:#059669,color:white,stroke-width:2px
    classDef async fill:#8b5cf6,stroke:#7c3aed,color:white,stroke-width:2px
    classDef data fill:#f59e0b,stroke:#d97706,color:white,stroke-width:2px
    classDef external fill:#64748b,stroke:#475569,color:white,stroke-width:2px

    class WebApp,AdminPanel,TelegramBot,MobilePWA client
    class CDN,Nginx,WAF red
    class AuthSvc,CoreAPI,AnalyticsAPI,StrategyAPI,CMS_API,Webhooks backend
    class QueueMgr,MLWorker,DataIngest,NotificationSvc,ReportGen async
    class PostgreSQL,RedisCache,RedisQueue,ObjectStore,VectorDB data
    class SportsAPIs,PaymentGW,LLMProvider,Monitoring external
```

#### Leyenda de Flujos Críticos
| Flujo | Propósito | SLA Objetivo |
|-------|-----------|--------------|
| `WebApp → CoreAPI → PostgreSQL` | Carga de datos de partido en tiempo real | <200ms p95 |
| `StrategyAPI → MLWorker → RedisQueue` | Generación asíncrona de recomendaciones tácticas | <2s para enqueue |
| `DataIngest → SportsAPIs → PostgreSQL` | Actualización de marcadores y estadísticas | <30s de latencia |
| `NotificationSvc → TelegramBot` | Alertas push a usuarios suscritos | <5s desde evento |
| `MLWorker → VectorDB` | Búsqueda semántica para prompts de IA | <100ms por query |

---

## 2. 📁 Estructura Detallada del Monorepo con Responsabilidades

```text
ozmar-sport/
│
├── 📄 README.md                          # 🏠 Landing del repo: quickstart, badges, enlaces clave
├── 📄 LICENSE                            # 📜 Licencia del proyecto (MIT / Propietaria)
├── 🔐 .env.example                       # 📋 Plantilla maestra de variables de entorno (nunca commitar .env real)
├── 📄 .gitignore                         # 🚫 Reglas de exclusión para Git (env, logs, IDE, OS)
├── 📄 .dockerignore                      # 🐳 Archivos a excluir del contexto de build Docker
├── 📄 package.json                       # 📦 Scripts raíz del monorepo (lint, format, test e2e)
├── 📄 tsconfig.json                      # ⚙️ Configuración base de TypeScript para todo el frontend
├── 📄 Makefile                           # 🛠️ Comandos automatizados: make up, make migrate, make test
│
├── 📁 ai_engine/                         # 🧠 MOTOR DE INTELIGENCIA ARTIFICIAL
│   ├── 📄 requirements.txt               # Dependencias Python específicas de ML (scikit-learn, xgboost, torch)
│   ├── 📄 config.py                      # Configuración de modelos, rutas de pesos, hiperparámetros
│   ├── 📁 models/                        # 🤖 Definición y entrenamiento de modelos
│   │   ├── 📄 elo.py                     # Sistema de rating ELO dinámico por equipo/jugador
│   │   ├── 📄 xgboost_predictor.py       # Modelo principal de predicción de resultados
│   │   ├── 📄 feature_engineering.py     # Pipeline de creación de features tácticas
│   │   └── 📄 model_registry.py          # Versionado y carga de modelos entrenados
│   ├── 📁 pipelines/                     # 🔄 Pipelines de procesamiento de datos
│   │   ├── 📄 ingestion.py               # Extracción y limpieza de datos de APIs deportivas
│   │   ├── 📄 validation.py              # Validación de calidad y consistencia de datos
│   │   └── 📄 transformation.py          # Normalización y enriquecimiento de métricas
│   ├── 📁 strategies/                    # 🎯 Lógica de recomendación táctica
│   │   ├── 📄 base_strategy.py           # Clase abstracta para estrategias
│   │   ├── 📄 offensive_press.py         # Estrategia: presión alta ofensiva
│   │   ├── 📄 counter_attack.py          # Estrategia: contraataque rápido
│   │   └── 📄 strategy_selector.py       # Motor de selección basado en contexto del partido
│   ├── 📁 utils/                         # 🧰 Utilidades compartidas
│   │   ├── 📄 metrics.py                 # Cálculo de xG, xA, posesión efectiva, etc.
│   │   └── 📄 logger.py                  # Logging estructurado para trazabilidad de predicciones
│   └── 📄 main.py                        # Entry point para ejecución de jobs ML (CLI / Cron)
│   # 👤 Responsabilidad: Data/ML Engineer
│
├── 📁 backend/                           # ⚙️ CORE DE LA API (FastAPI + SQLAlchemy Async)
│   ├── 📄 pyproject.toml                 # Dependencias y configuración del proyecto Python
│   ├── 📄 pyrefly.toml                   # 🔬 Configuración del type checker Pyrefly
│   ├── 📄 run_migrations.py              # Script para ejecutar Alembic migrations
│   ├── 📁 app/
│   │   ├── 📄 main.py                    # 🚀 Factory de la app FastAPI (middleware, CORS, lifespan)
│   │   ├── 📄 database.py                # 🔗 Configuración de SQLAlchemy Async + session maker
│   │   ├── 📁 api/                       # 🌐 Definición de endpoints y rutas
│   │   │   ├── 📄 deps.py                # 🔐 Dependencias inyectables (DB session, current_user)
│   │   │   ├── 📄 auth.py                # 🔑 Endpoints de login, registro, refresh token
│   │   │   ├── 📄 matches.py             # ⚽ CRUD de partidos, filtros, estadísticas en vivo
│   │   │   ├── 📄 predictions.py         # 🎯 Generación y consulta de predicciones/estrategias
│   │   │   ├── 📄 analytics.py           # 📊 Métricas de usuario, rendimiento, gamificación
│   │   │   └── 📄 webhooks.py            # 🔗 Handlers para Stripe, proveedores de datos
│   │   ├── 📁 models/                    # 🗄️ Declaración de entidades SQLAlchemy
│   │   │   ├── 📄 base.py                # Clase base con mixins (timestamp, soft delete)
│   │   │   ├── 📄 user.py                # Modelo de usuario: roles, subscription, preferences
│   │   │   ├── 📄 match.py               # Modelo de partido: equipos, fecha, estado, metadata
│   │   │   ├── 📄 analytics.py           # 📈 PlayerPerformance, GoalEvent, TeamStats
│   │   │   ├── 📄 advanced_metrics.py    # 🎯 PlayerXGStats, TacticalPatterns, StrategyHistory
│   │   │   └── 📄 prediction.py          # 🤖 Resultados de IA: estrategia recomendada, confianza
│   │   ├── 📁 schemas/                   # 📋 Validación y serialización con Pydantic
│   │   │   ├── 📄 user.py                # Request/Response schemas para autenticación
│   │   │   ├── 📄 match.py               # Schemas para creación, actualización, filtrado
│   │   │   ├── 📄 prediction.py          # Contrato de entrada/salida para motor de estrategias
│   │   │   └── 📄 shared.py              # Tipos reutilizables: Pagination, ErrorResponse
│   │   ├── 📁 services/                  # ⚙️ Lógica de negocio encapsulada
│   │   │   ├── 📄 auth_service.py        # Hashing, JWT generation, role validation
│   │   │   ├── 📄 match_service.py       # Reglas de negocio para gestión de partidos
│   │   │   ├── 📄 prediction_service.py  # Orquestación: valida input → llama a AI → guarda resultado
│   │   │   ├── 📄 analytics_service.py   # Cálculo de KPIs, agregaciones, reportes
│   │   │   └── 📄 notification_service.py# Envío de alertas por email/Telegram/push
│   │   ├── 📁 core/                      # 🔧 Configuración y utilidades transversales
│   │   │   ├── 📄 config.py              # 📦 Carga de settings vía pydantic-settings + .env
│   │   │   ├── 📄 security.py            # 🔐 Password hashing, JWT utils, rate limiting
│   │   │   ├── 📄 logger.py              # 🪵 Configuración de logging estructurado (JSON)
│   │   │   └── 📄 exceptions.py          # 🚨 HTTPException personalizadas + error handler global
│   │   └── 📁 workers/                   # ⚡ Tareas asíncronas (Celery / RQ / Redis Queue)
│   │       ├── 📄 tasks.py               # Definición de tareas: send_email, generate_report, sync_data
│   │       └── 📄 scheduler.py           # Configuración de Celery Beat para jobs programados
│   └── 📁 tests/                         # 🧪 Tests unitarios e integración (pytest + httpx)
│       ├── 📄 conftest.py                # Fixtures compartidas: db_session, test_client, mock_ai
│       ├── 📁 unit/                      # Tests de servicios y utilidades (rápidos, sin DB)
│       └── 📁 integration/               # Tests de endpoints con DB en memoria / testcontainers
│   # 👤 Responsabilidad: Backend / API Engineer
│
├── 📁 frontend/                          # 🎨 INTERFAZ DE USUARIO (Next.js 14 + App Router)
│   ├── 📄 package.json                   # Dependencias y scripts de desarrollo/build
│   ├── 📄 next.config.js                 # Configuración de Next.js: redirects, headers, images
│   ├── 📄 tailwind.config.ts             # 🎨 Tema personalizado: colores "Gamer Elite", spacing, fonts
│   ├── 📄 postcss.config.js              # Configuración de PostCSS plugins
│   ├── 📄 tsconfig.json                  # Configuración estricta de TypeScript para frontend
│   ├── 📁 src/
│   │   ├── 📁 app/                       # 🗺️ App Router: rutas, layouts, pages, loading states
│   │   │   ├── 📄 layout.tsx             # Layout raíz: providers, fonts, metadata SEO
│   │   │   ├── 📄 page.tsx               # 🏠 Landing page principal (hero, features, CTA)
│   │   │   ├── 📁 (auth)/                # 🔄 Route group para autenticación (sin layout heredado)
│   │   │   │   ├── 📁 login/
│   │   │   │   │   └── 📄 page.tsx       # Formulario de login + social auth
│   │   │   │   └── 📁 register/
│   │   │   │       └── 📄 page.tsx       # Registro con validación en tiempo real
│   │   │   ├── 📁 dashboard/             # 📊 Panel principal post-login
│   │   │   │   ├── 📄 page.tsx           # Vista resumen: predicciones activas, XP, badges
│   │   │   │   ├── 📁 matches/           # Listado y detalle de partidos con análisis
│   │   │   │   ├── 📁 predictions/       # Historial y detalle de estrategias recomendadas
│   │   │   │   └── 📁 profile/           # Gestión de cuenta, subscription, preferencias
│   │   │   ├── 📁 api/                   # 🔄 Route Handlers para BFF pattern (opcional)
│   │   │   │   └── 📄 predictions/
│   │   │   │       └── 📄 route.ts       # Proxy tipo BFF: agrega contexto de usuario antes de llamar backend
│   │   │   └── 📁 globals.css            # Estilos globales + imports de Tailwind
│   │   ├── 📁 components/                # 🧱 Componentes UI reutilizables y específicos
│   │   │   ├── 📁 ui/                    # 🎨 Componentes base de shadcn/ui (Button, Card, Dialog...)
│   │   │   ├── 📁 landing/               # 🏠 Componentes específicos de la landing page
│   │   │   │   ├── 📄 HeroSection.tsx    # Hero con animaciones Framer Motion + CTA
│   │   │   │   ├── 📄 FeaturesGrid.tsx   # Grid de características con icons y hover effects
│   │   │   │   ├── 📄 ProofWidget.tsx    # Widget de "prueba social": usuarios activos, precisión IA
│   │   │   │   └── 📄 LandingFooter.tsx  # Footer con animación de brillo (motion.div) ✨
│   │   │   ├── 📁 dashboard/             # 📊 Componentes del panel de usuario
│   │   │   │   ├── 📄 StatsCard.tsx      # Tarjeta de métrica con trend indicator
│   │   │   │   ├── 📄 PredictionCard.tsx # Visualización de estrategia recomendada + confianza
│   │   │   │   ├── 📄 MatchTimeline.tsx  # Timeline interactivo de eventos del partido
│   │   │   │   └── 📄 StrategyVisualizer.tsx # Diagrama táctico con SVG/Canvas
│   │   │   ├── 📁 shared/                # 🔁 Componentes transversales
│   │   │   │   ├── 📄 Navbar.tsx         # Navegación responsive con estado de auth
│   │   │   │   ├── 📄 Sidebar.tsx        # Sidebar colapsable para dashboard
│   │   │   │   ├── 📄 LoadingSpinner.tsx # Spinner con animación suave + skeleton fallback
│   │   │   │   └── 📄 ErrorMessage.tsx   # Componente de error con icono y acción de retry
│   │   │   └── 📁 providers/             # ⚙️ Context providers: Theme, Auth, QueryClient
│   │   ├── 📁 hooks/                     # 🪝 Custom hooks para lógica reutilizable
│   │   │   ├── 📄 useAuth.ts             # Estado de autenticación + métodos de login/logout
│   │   │   ├── 📄 usePredictions.ts      # Fetching + caching de predicciones con React Query
│   │   │   ├── 📄 useMatchLive.ts        # WebSocket hook para actualizaciones en tiempo real
│   │   │   ├── 📄 useReducedMotion.ts    # Hook de accesibilidad para animaciones
│   │   │   └── 📄 useI18n.ts             # Wrapper sobre next-intl para traducciones
│   │   ├── 📁 lib/                       # 🧰 Utilidades y configuración transversal
│   │   │   ├── 📄 api.ts                 # Cliente HTTP configurado: base URL, interceptors, retries
│   │   │   ├── 📄 utils.ts               # Funciones puras: formateo de fechas, números, clases CSS
│   │   │   ├── 📄 constants.ts           # Valores constantes: rutas, timeouts, límites de UI
│   │   │   ├── 📄 validations.ts         # Schemas Zod para validación de formularios en frontend
│   │   │   └── 📄 types.ts               # Tipos TypeScript compartidos: User, Match, Prediction
│   │   ├── 📁 styles/                    # 🎨 Estilos específicos por módulo (CSS Modules opcional)
│   │   └── 📁 i18n/                      # 🌍 Configuración de internacionalización
│   │       ├── 📄 request.ts             # Middleware para detectar idioma desde headers/cookie
│   │       ├── 📄 routing.ts             # Configuración de rutas localizadas
│   │       └── 📁 messages/              # Archivos JSON de traducciones por idioma
│   │           ├── 📄 en.json
│   │           ├── 📄 es.json
│   │           └── 📄 pt.json
│   ├── 📁 public/                        # 🖼️ Assets estáticos: imágenes, icons, fonts, manifest PWA
│   └── 📁 tests/                         # 🧪 Tests de componentes y E2E (Jest + React Testing Library + Playwright)
│       ├── 📁 unit/                      # Tests de componentes aislados (mock de props y hooks)
│       ├── 📁 integration/               # Tests de flujos: login → dashboard → ver predicción
│       └── 📁 e2e/                       # Tests E2E con Playwright: auth-flow.spec.ts, prediction-flow.spec.ts
│   # 👤 Responsabilidad: Frontend Developer (Next.js Specialist)
│
├── 📁 telegram_bot/                      # 🤖 BOT DE TELEGRAM (Aiogram 3 Async)
│   ├── 📄 requirements.txt               # Dependencias: aiogram, aiohttp, python-dotenv
│   ├── 📄 config.py                      # Configuración: token, webhook URL, commands registry
│   ├── 📁 handlers/                      # 🎯 Manejadores de comandos y callbacks
│   │   ├── 📄 start.py                   # Comando /start: onboarding, menú principal
│   │   ├── 📄 predictions.py             # Comandos: /predict, /strategy, /history
│   │   ├── 📄 subscriptions.py           # Gestión de alertas: /subscribe, /unsubscribe
│   │   ├── 📄 profile.py                 # Consulta de perfil: /me, /stats, /badges
│   │   └── 📄 admin.py                   # Comandos administrativos (solo roles permitidos)
│   ├── 📁 keyboards/                     # ⌨️ Definición de teclados inline y reply personalizados
│   │   ├── 📄 main_menu.py               # Menú principal con botones de navegación rápida
│   │   ├── 📄 prediction_options.py      # Opciones de filtrado para generar predicciones
│   │   └── 📄 subscription_tiers.py      # Selector de planes de suscripción
│   ├── 📁 services/                      # ⚙️ Lógica de negocio específica del bot
│   │   ├── 📄 api_client.py              # Cliente HTTP para comunicarse con backend FastAPI
│   │   ├── 📄 message_formatter.py       # Formateo de respuestas: markdown, emojis, estructuras
│   │   └── 📄 rate_limiter.py            # Control de frecuencia de mensajes por usuario
│   ├── 📁 middlewares/                   # 🔄 Middlewares de aiogram: logging, error handling, throttling
│   └── 📄 main.py                        # Entry point: setup del bot, polling/webhook, graceful shutdown
│   # 👤 Responsabilidad: Backend Developer con experiencia en bots/async
│
├── 📁 infra/                             # 🐳 ORQUESTACIÓN DE INFRAESTRUCTURA
│   ├── 📄 docker-compose.yml             # 🐳 Servicios para desarrollo: app, db, redis, nginx, ollama
│   ├── 📄 docker-compose.prod.yml        # 🚀 Overrides para producción: replicas, recursos, secrets
│   ├── 📄 docker-compose.monitoring.yml  # 📈 Stack opcional: Prometheus, Grafana, Loki
│   ├── 📁 nginx/
│   │   ├── 📄 nginx.conf                 # Configuración principal: upstreams, locations, headers
│   │   ├── 📄 conf.d/
│   │   │   ├── 📄 api.conf               # Routing específico para /api → backend:8000
│   │   │   ├── 📄 frontend.conf          # Routing para / → frontend:3000 + cache de estáticos
│   │   │   └── 📄 security.conf          # Headers de seguridad: CSP, HSTS, X-Frame-Options
│   │   └── 📄 ssl/                       # 📜 Certificados TLS (letsencrypt o propios)
│   ├── 📁 postgres/
│   │   ├── 📄 init-db.sql                # Script de inicialización: extensions, roles, schemas
│   │   └── 📄 backup.sh                  # Script de backup automático con rotación
│   ├── 📁 redis/
│   │   ├── 📄 redis.conf                 # Configuración: persistencia AOF, límites de memoria, ACL
│   │   └── 📄 monitor.sh                 # Script de monitoreo básico: info, slowlog, memory
│   ├── 📁 scripts/
│   │   ├── 📄 health-check.sh            # Verificación de salud de todos los servicios
│   │   ├── 📄 migrate.sh                 # Ejecución segura de migraciones en deploy
│   │   └── 📄 seed-dev.sh                # Poblado de datos de desarrollo para testing
│   └── 📁 monitoring/
│       ├── 📄 prometheus.yml             # Configuración de scraping de métricas
│       ├── 📄 grafana/
│       │   ├── 📄 dashboards/            # JSONs de dashboards preconfigurados
│       │   └── 📄 datasources/           # Configuración de conexión a Prometheus/PostgreSQL
│       └── 📄 alerts/                    # Reglas de alerta: alta latencia, errores 5xx, DB down
│   # 👤 Responsabilidad: DevOps / Platform Engineer
│
├── 📁 docs/                              # 📚 DOCUMENTACIÓN TÉCNICA Y OPERATIVA
│   ├── 📄 ARQUITECTURA_Y_ESTRUCTURA.md   # 🏗️ Este documento: arquitectura, estructura, responsabilidades
│   ├── 📄 API_CONTRACTS.md               # 🤝 Especificación de contratos API (OpenAPI / YAML examples)
│   ├── 📄 ONBOARDING.md                  # 🚀 Guía paso a paso para nuevos desarrolladores
│   ├── 📄 DEPLOYMENT_RUNBOOK.md          # 🚨 Procedimientos de deploy, rollback, recovery
│   ├── 📄 TROUBLESHOOTING.md             # 🔧 Solución de problemas comunes: DB connection, CORS, build errors
│   ├── 📁 api-contracts/                 # 📋 Definiciones formales de endpoints críticos
│   │   ├── 📄 predictions.yml            # Contrato POST /api/v1/predictions/generate
│   │   ├── 📄 auth.yml                   # Contrato de flujos de autenticación
│   │   └── 📄 webhooks.yml               # Contrato de eventos entrantes desde proveedores externos
│   └── 📁 decisions/                     # 🧭 Architecture Decision Records (ADRs)
│       ├── 📄 001-choose-fastapi.md      # Por qué FastAPI sobre Django/Flask
│       ├── 📄 002-monorepo-structure.md  # Justificación de estructura de monorepo
│       └── 📄 003-async-first-approach.md# Razones para adoptar async/await en todo el backend
│
├── 📁 scratch/                           # 🧪 SCRIPTS EXPLORATORIOS Y DE DIAGNÓSTICO
│   ├── 📄 check_analytics_data.py        # ✅ Script asíncrono para validar integridad de datos analíticos
│   ├── 📄 test_prediction_flow.py        # 🎯 Prueba end-to-end del flujo: input → AI → respuesta
│   ├── 📄 benchmark_api.py               # ⚡ Benchmark de endpoints críticos bajo carga
│   ├── 📄 explore_embeddings.py          # 🔍 Exploración de vectores en VectorDB para debugging de RAG
│   └── 📄 generate_sample_data.py        # 🎲 Generador de datos sintéticos para desarrollo/testing
│   # 👤 Responsabilidad: Cualquier desarrollador para debugging rápido (no commitar cambios permanentes aquí)
│
├── 📁 scripts/                           # 🛠️ SCRIPTS UTILITARIOS DE ENTORNO Y MANTENIMIENTO
│   ├── 📄 generate-env.sh                # 🔐 Generador interactivo de .env con validación de valores
│   ├── 📄 run_migrations.sh              # 🗄️ Wrapper seguro para ejecutar Alembic con rollback automático
│   ├── 📄 seed-production.sh             # 🌱 Poblado controlado de datos maestros en producción
│   ├── 📄 backup-restore.sh              # 💾 Procedimiento de restauración de backup con verificación
│   └── 📄 cleanup-temp.sh                # 🧹 Limpieza de archivos temporales, logs antiguos, cache
│
├── 📁 backups/                           # 💾 VOLCADOS PROGRAMADOS DE BASE DE DATOS (NO COMMITAR)
│   ├── 📄 .gitkeep                       # Mantener carpeta en Git pero vacía
│   └── # 👤 Responsabilidad: DevOps / Script de backup automático (excluido de repo real)
│
├── 📁 progress/                          # 🎯 TRACKING DE PROGRESO Y CHECKLISTS DEL PROYECTO
│   ├── 📄 roadmap.md                     # 🗺️ Hoja de ruta con milestones y fechas objetivo
│   ├── 📄 sprint-backlog.md              # 📋 Tareas asignadas por sprint con criterios de aceptación
│   ├── 📄 definition-of-done.md          # ✅ Criterios obligatorios para considerar una tarea "terminada"
│   └── 📄 retrospective-template.md      # 🔄 Plantilla para sesiones de mejora continua del equipo
│
├── 📁 resultados/                        # 📊 SALIDA DE DATOS TEMPORALES Y REPORTES DE TESTING
│   ├── 📄 .gitkeep                       # Mantener carpeta en Git pero vacía
│   └── # 👤 Responsabilidad: Data/ML Engineer para exportación de resultados de experimentos
│
├── 📁 .github/                           # ⚙️ CONFIGURACIÓN DE GITHUB ACTIONS Y WORKFLOWS
│   ├── 📄 PULL_REQUEST_TEMPLATE.md       # 📝 Plantilla estandarizada para describir cambios en PRs
│   └── 📁 workflows/
│       ├── 📄 ci.yml                     # 🔄 CI: lint, typecheck, test unitario en cada push/PR
│       ├── 📄 cd-staging.yml             # 🚀 CD a staging: build, migrate, deploy tras merge a develop
│       ├── 📄 cd-production.yml          # 🎯 CD a producción: aprobación manual + rollout progresivo
│       └── 📄 security-scan.yml          # 🔒 Escaneo de dependencias y secretos en cada PR
│
├── 📁 .vscode/                           # ⚙️ CONFIGURACIÓN RECOMENDADA PARA VISUAL STUDIO CODE
│   ├── 📄 settings.json                  # Configuración de formatter, linter, extensions recomendadas
│   ├── 📄 extensions.json                # Lista de extensions para instalar automáticamente
│   └── 📄 launch.json                    # Configuración de debugging para backend/frontend
│
└── 📁 .idea/                             # ⚙️ CONFIGURACIÓN PARA PYCHARM / INTELLIJ (OPCIONAL)
    ├── 📄 misc.xml
    ├── 📄 modules.xml
    └── 📄 vcs.xml
```

#### 🔑 Claves de Distribución por Carpeta

| Carpeta | Propietario Principal | Tipos de Cambios Permitidos | Proceso de Revisión |
|---------|----------------------|----------------------------|-------------------|
| `frontend/src/components/` | Frontend Dev | UI, animaciones, integración de API | PR + review de UX + typecheck |
| `backend/app/api/` | Backend Engineer | Nuevos endpoints, validaciones | PR + test integration + pyrefly |
| `backend/app/models/` | Backend + Data Eng | Esquema de BD, relaciones | PR + migración Alembic + review de esquema |
| `ai_engine/models/` | ML Engineer | Entrenamiento, features, métricas | PR + validación de resultados + ADR si cambia arquitectura |
| `infra/docker-compose.yml` | DevOps | Servicios, puertos, volúmenes | PR + prueba en staging + checklist de deploy |
| `docs/` | Tech Lead / Todos | Actualización de arquitectura, onboarding | PR + aprobación de Tech Lead |
| `scratch/` | Cualquier Dev | Scripts de diagnóstico, exploración | **No requiere PR** (pero no commitar cambios permanentes) |

---

## 3. 👥 Mapa de Responsabilidades y Distribución de Tareas

Para optimizar el desarrollo, el monorepo requiere clara delimitación de funciones. Se sugieren los siguientes flujos de trabajo basados en los módulos del proyecto:

| Módulo / Capa | Rol / Perfil | Responsabilidades Principales | Dependencias Claves |
|---------------|--------------|-------------------------------|---------------------|
| **`frontend/`** | **Frontend Developer (Next.js)** | UI/UX (Gamer Elite aesthetic), Integración de API, I18n, Zustand state, Framer Motion animaciones. | Contratos de API (JSON), Diseños UI/UX. |
| **`backend/`** | **Backend / API Engineer** | Creación de endpoints FastAPI, validaciones Pydantic, consultas SQLAlchemy, autenticación y seguridad. | Esquema de BD, integraciones externas (Stripe, Scraping). |
| **`ai_engine/`** | **Data / ML Engineer** | Modelos ELO, pipelines de Ingesta, generación de métricas (xG), integración con LLMs. | Acceso de lectura a BD limpia, workers Redis. |
| **`telegram_bot/`** | **Backend Developer** | Gestiòn asíncrona de comandos, webhooks, subscripciones y alertas programadas. | APIs internas, Redis para cache/state. |
| **`infra & nginx/`** | **DevOps / SysAdmin** | Contenerización (Docker), orquestación, CI/CD, monitoreo, performance, SSL. | Variables de entorno, scripts de validación. |

### 💡 Sprints Recomendados
1. **Milestone UI & Estabilidad:** Terminar de estabilizar componentes y traducciones (`ProofWidget`, `LandingFooter`), asegurar Type Safety absoluto.
2. **Milestone Data Pipeline:** Cerrar ingesta de analíticas, verificar integridad referencial de `check_analytics_data.py`.
3. **Milestone IA Integrada:** Conectar las salidas de `ai_engine` con los endpoints de visualización en Next.js.
4. **Milestone Infra & Producción:** Configurar CI/CD para deploy en staging y ajustar `docker-compose.prod.yml`.

---

## 4. 🔄 Flujo de Desarrollo y Validación

Para mantener un estándar "Gamer Elite" robusto y libre de fallos, aplicamos estrictos procesos:

1. **Type Checking y Validaciones Previas:**
   - En el backend se utiliza **Pyrefly** configurado en `pyrefly.toml` (y se permite `pyrefly: ignore` únicamente con justificación estricta).
   - En el frontend, un commit requiere pasar exitosamente `npx tsc --noEmit` y `npm run lint`.
2. **Scripts de Diagnóstico Asíncrono:**
   - La carpeta `scratch/` almacena scripts (como `check_analytics_data.py`) que aplican técnicas *fail-fast* para confirmar integridad de conexión, mapeo y volumen de datos antes de subir código.
3. **Manejo de Secretos:**
   - Archivos `generate-env.sh` y entornos `.env` locales (nunca comiteados).
   - Uso de `pydantic-settings` para validar todas las variables críticas (URL de DB, APIs, Tokens).
4. **Colaboración mediante Ramas:**
   - Se recomienda aislar features experimentales o corrección de bugs profundos usando Worktrees o branches dedicadas, validando el impacto e2e con `npm run build` en cliente y tests asíncronos en servidor antes de hacer merge.

---

## 5. 📈 Próximos Pasos y Escalabilidad

El proyecto tiene cimientos fuertes, pero debe estar preparado para escala masiva en métricas, predicciones por día y carga del bot de Telegram.

- **Observabilidad:** Integrar herramientas como Prometheus o Datadog para trackear latencias en FastAPI y caídas en Next.js.
- **Testing End-to-End:** Completar flujos con Playwright en el frontend (ej. `auth-flow.spec.ts`) validando roles de usuario (Free/Pro).
- **Caché Distribuido Estratégico:** Mejorar uso de Redis no solo para colas, sino para peticiones críticas a métricas pesadas.
- **Documentación Viva:** Este mismo archivo será actualizado conforme ingresen nuevos servicios, colas de RabbitMQ, Kafka, o arquitecturas orientadas a eventos.

---

## 6. 🕸️ Matriz de Dependencias entre Módulos

El flujo de información y eventos entre los distintos microservicios/componentes:

```mermaid
graph LR
    frontend -->|GET /api/predictions| backend
    backend -->|Read| ai_engine
    ai_engine -->|Write results| backend
    telegram_bot -->|Subscribe| backend
    backend -->|Publish events| redis
```

---

## 7. 🤝 Contratos de API Críticos (Ejemplo)

Para estandarizar la comunicación entre frontend y backend, este es un ejemplo de nuestro esquema de contratos:

```yaml
# docs/api-contracts/predictions.yml
POST /api/v1/predictions/generate:
  request:
    match_id: string
    team_ids: [string]
    strategy_filters?: object
  response:
    prediction_id: string
    recommended_strategy: StrategyDTO
    confidence_score: float  # 0.0 - 1.0
    metadata: PredictionMeta
```

---

## 8. 🚀 Checklist de Onboarding para Nuevos Devs

Si acabas de unirte al proyecto OZMAR-SPORT, sigue estos pasos el primer día:

- [ ] Clonar repo y ejecutar `make setup`
- [ ] Copiar `.env.example` → `.env` y configurar variables locales
- [ ] Ejecutar `docker compose up -d` y verificar estado con `docker compose ps`
- [ ] Correr script de diagnóstico inicial: `python scratch/check_analytics_data.py`
- [ ] Validar configuración de type checking: `cd backend && pyrefly check .`
- [ ] Leer este documento (`docs/ARQUITECTURA_Y_ESTRUCTURA_DEL_PROYECTO.md`) en su totalidad.

---

## 📜 Historial de Versiones

| Versión | Fecha | Cambios Principales | Autor |
|---------|-------|---------------------|-------|
| 1.0.0 | 2026-05-10 | Documento inicial de arquitectura, estructura y dependencias. | IA + Oscar M. |
| 1.1.0 | 2026-05-10 | Arquitectura detallada + estructura de monorepo con responsabilidades | Oscar M. |

---
_Documento generado y mantenido por el equipo OZMAR SPORT (Oscar M. & IA Technical Lead)._
