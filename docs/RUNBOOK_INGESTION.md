# Runbook: Ingestión de Datos en OZMAR-SPORT

Este documento describe el flujo de ingestión de datos, los problemas comunes encontrados y cómo mantener el sistema de datos sincronizado con LiveScore API.

## 🏗️ Arquitectura de Ingestión

1. **`LiveScoreClient`**: Cliente HTTP asíncrono que maneja la autenticación y el desempaquetado de respuestas JSON anidadas.
2. **`DataIngestionService`**: Orquestador que mapea datos de la API a modelos SQLAlchemy y realiza operaciones `UPSERT` en PostgreSQL.
3. **Celery Beat**: Programador que dispara tareas periódicas.
4. **Celery Workers**: Ejecutan el procesamiento en segundo plano para evitar bloquear el backend.

## 🔄 Flujos de Sincronización

### 1. Fixtures (Tareas de Ingestión)
*   **Frecuencia**: Cada 30 minutos.
*   **Proceso**: Sincroniza competiciones -> Upsert de partidos -> Creación dinámica de equipos faltantes.
*   **Comando Manual**:
    ```bash
    docker-compose exec celery_worker celery -A app.workers.celery_app call app.workers.ingestion_tasks.sync_fixtures_task
    ```

### 2. Live Scores (Marcadores en Tiempo Real)
*   **Frecuencia**: Cada 2 minutos.
*   **Proceso**: Busca partidos con estado `live`, actualiza marcadores y minutos. Si detecta un cambio en el score, publica un evento en Redis Pub/Sub.

### 3. Clasificaciones (Standings)
*   **Frecuencia**: Bajo demanda o periódica por liga.
*   **Importante**: Requiere `competition_id` y `season_year`.

## 🛠️ Solución de Problemas Comunes (Lessons Learned)

### 1. Error de Columna `updated_at` en Upserts
*   **Problema**: Ciertas tablas (como `competition_seasons`) no tienen trigger de `updated_at` o la columna está ausente en el bloque `SET` del upsert.
*   **Solución**: Asegurarse de que el bloque `SET` de `on_conflict_do_update` solo incluya columnas existentes en el modelo.

### 2. Duplicidad de Ligas (Slugs)
*   **Problema**: Ligas con el mismo nombre en diferentes países causaban conflictos de slug.
*   **Solución**: Se modificó `DataMapper` para generar slugs únicos usando el `external_id`: `slug = f"{name}-{external_id}"`.

### 3. Integridad Referencial en Carga Masiva
*   **Problema**: Intentar insertar partidos antes de que existan las ligas o equipos.
*   **Solución**: Uso de `_get_model_id_by_external` para crear "placeholders" si un ID externo no se encuentra antes de la transacción principal.

### 4. Bucle de Reinicio del Motor de IA
*   **Problema**: El contenedor de IA finalizaba tras el warmup, provocando reinicios infinitos por la política de Docker.
*   **Solución**: Añadido bucle de espera persistente en `warmup()` para operar como Sidecar estable.

## 🚀 Comandos de Verificación Rápidos

```bash
# Ver conteo de datos
docker-compose exec postgres psql -U ozmar -d ozmar_sport -c "SELECT COUNT(*) FROM teams;"
docker-compose exec postgres psql -U ozmar -d ozmar_sport -c "SELECT COUNT(*) FROM matches WHERE status='live';"

# Ver logs de errores
docker-compose logs celery_worker | grep ERROR
```
