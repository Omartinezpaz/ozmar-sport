---
Versión: 1.0.0
Fecha: 2026-05-10
Stack: Next.js 14+, Python 3.11+, FastAPI, PostgreSQL, Docker
Propósito: Documentación técnica centralizada sobre la arquitectura y la distribución de trabajo.
Estado: Activo / En Desarrollo Continúo
---

# 🏗️ Arquitectura y Estructura del Proyecto: OZMAR SPORT

Este documento sirve como referencia central ("Single Source of Truth") para el equipo de desarrollo, documentando la arquitectura general del sistema, su distribución de carpetas y los roles y responsabilidades de los equipos.

---

## 1. 📐 Arquitectura del Sistema

OZMAR SPORT sigue un modelo de arquitectura orientada a servicios, separando el frontend moderno, el backend de APIs y la inteligencia artificial en capas discretas con responsabilidades específicas.

### Principios de Diseño
- **Separación de Responsabilidades:** El Frontend maneja únicamente el estado y presentación del UI (Server/Client Components), el Backend de API expone datos de manera síncrona/asíncrona y controla el dominio, y el AI Engine ejecuta el procesamiento pesado y tareas en segundo plano.
- **Async-First:** Uso de SQLAlchemy Async y FastAPI asíncrono en Python para maximizar el throughput.
- **Type-Safe End-to-End:** Integración de Pyrefly en backend para la validación estática de tipos, junto a TypeScript estricto en el frontend.
- **Configuraciones Externalizadas:** Manejo de configuraciones por `.env`, evitando credenciales hardcodeadas (12-Factor App).

### Diagrama de Arquitectura (Mermaid)

```mermaid
flowchart TB
    subgraph Cliente
        F[Frontend Next.js 14+]
        T[Telegram Bot]
    end

    subgraph Infraestructura de Red
        N[Nginx Reverse Proxy]
    end

    subgraph API & Lógica de Negocio
        B[Backend FastAPI]
    end

    subgraph Procesamiento & Machine Learning
        AI[AI Engine / Celery Workers]
    end

    subgraph Capa de Datos
        DB[(PostgreSQL)]
        R[(Redis)]
    end

    F -->|HTTPS / REST| N
    T -->|Webhooks / Polling| B
    
    N -->|Proxy Pass| B
    
    B <-->|SQLAlchemy Async| DB
    B <-->|Caché / Colas| R
    
    AI <-->|Lectura/Escritura| DB
    AI <-->|Task Queue| R
    B -->|Encola Tareas| R
```

---

## 2. 📁 Estructura de Directorios Completa

A continuación, la anatomía del monorepo y la responsabilidad técnica de cada módulo principal:

```text
ozmar-sport/
├── ai_engine/          # 🧠 Motor de IA y modelos de Machine Learning (scripts de predicción, LLM).
├── backend/            # ⚙️ Core de la API: FastAPI, rutas, Pydantic schemas, modelos SQLAlchemy.
│   ├── app/            # Código fuente de la app Python.
│   │   ├── api/        # Endpoints y rutas expuestas.
│   │   ├── models/     # Declaración de tablas y entidades BD.
│   │   ├── services/   # Lógica de negocio (auth, pagos, analíticas).
│   │   └── core/       # Configuraciones y utilidades de seguridad.
├── backups/            # 💾 Volcados programados de base de datos.
├── docs/               # 📄 Documentación técnica, manuales, runbooks y guías operativas.
├── frontend/           # 🎨 Interfaz de Usuario: Next.js App Router, TailwindCSS, Framer Motion.
│   ├── src/
│   │   ├── app/        # Rutas y páginas de la aplicación.
│   │   ├── components/ # Componentes UI (Landing, Dashboard, Formularios, Decoradores).
│   │   ├── hooks/      # Hooks personalizados y capa i18n (next-intl).
│   │   └── lib/        # Utilidades, configuración shadcn y fetching data.
├── nginx/              # 🛡️ Configuración del Reverse Proxy, routing de API y Web.
├── progress/           # 🎯 Tracking de progreso y checklists del proyecto.
├── resultados/         # 📊 Salida de datos temporales, scripts de testing.
├── scratch/            # 🧪 Scripts exploratorios y de pruebas diagnósticas (ej: check_analytics_data.py).
├── scripts/            # 🛠️ Scripts utilitarios de entorno (migrations, seeds).
├── telegram_bot/       # 🤖 Código del bot interactivo y alertas (Telegram API).
├── docker-compose.yml  # 🐳 Orquestación de infraestructura en desarrollo.
├── Makefile            # 📝 Comandos automatizados para el ciclo de desarrollo (make up, make build).
└── pyrefly.toml        # 🔬 Configuración del type checker avanzado de Python (Pyrefly).
```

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

---
_Documento generado y mantenido por el equipo OZMAR SPORT (Oscar M. & IA Technical Lead)._
