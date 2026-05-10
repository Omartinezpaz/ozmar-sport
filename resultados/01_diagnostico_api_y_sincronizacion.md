# Diagnóstico de Sincronización - Ozmar Sport

## Estado Actual
El dashboard no muestra información sincronizada debido a fallos en la capa de datos (API) y en la persistencia (Base de Datos).

## 1. Problemas con la API de LiveScore
Se realizaron pruebas de conectividad utilizando los scripts de diagnóstico en la carpeta `scratch/`.

- **Script:** `scratch/test_api_basic.py`
- **Resultado:** `Status: 200`, `Body: Blocked 3`
- **Análisis:** El error `Blocked 3` indica que las credenciales actuales (`LIVESCORE_API_KEY` / `LIVESCORE_API_SECRET`) no tienen permisos para acceder a los datos, o han sido restringidas por el proveedor. Esto impide la ingesta de nuevos partidos y cuotas para el día de hoy.

## 2. Errores de Esquema en la Base de Datos
Al intentar consultar los datos existentes para el día de hoy, el backend arroja errores de SQL.

- **Error Detectado:** `sqlalchemy.exc.ProgrammingError: (sqlalchemy.dialects.postgresql.asyncpg.ProgrammingError) <class 'asyncpg.exceptions.UndefinedColumnError'>: no existe la columna matches.score_ht_home`
- **Análisis:** El modelo de datos en Python (`app/models/match.py`) define columnas como `score_ht_home` y `score_ht_away`, pero estas no existen físicamente en la tabla `matches` de la base de datos.
- **Impacto:** Cualquier consulta que intente cargar los detalles de los partidos fallará, incluso si hubiera datos en la tabla.

## 3. Comportamiento Anómalo de Celery
Se observó en los logs que la tarea `broadcast_vip_prediction` se está ejecutando en un bucle excesivamente rápido (varias veces por segundo).

- **Causa probable:** El motor de Value Bets está detectando oportunidades (posiblemente de partidos pasados o mal procesados) y encolando notificaciones masivas sin control de frecuencia adecuado.
- **Acción recomendada:** Ajustar el intervalo de escaneo y verificar el estado de los partidos "Scheduled" que podrían estar alimentando este bucle.

## Próximos Pasos
1. **Corregir Esquema:** Actualizar la base de datos para incluir las columnas faltantes (`score_ht_home`, `score_ht_away`, etc.).
2. **Validar API:** Es necesario que el usuario verifique el estado de su suscripción en LiveScore API o proporcione nuevas credenciales.
3. **Optimizar Tareas:** Corregir el bucle de notificaciones en Celery para evitar saturación del sistema.
