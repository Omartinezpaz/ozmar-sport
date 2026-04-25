# Reporte de Errores Presentes - OZMAR-SPORT-DEPORTES

Este documento detalla los errores críticos identificados que impiden el funcionamiento correcto de la plataforma.

## 1. Infraestructura (Docker & Red)
### 🛑 Conflicto de Puertos (Crítico)
Los puertos estándar de PostgreSQL (`5432`) y Redis (`6379`) están siendo utilizados por procesos nativos de Windows (PIDs: 5152, 18304, 27244).
- **Impacto**: `docker-compose up` falla al intentar mapear estos puertos, impidiendo que el backend se conecte a los servicios.
- **Solución Recomendada**: Detener los servicios locales de Postgres y Redis en Windows o cambiar los puertos en el archivo `docker-compose.yml` (ej: `5433:5432`).

### ⚠️ Configuración de DATABASE_URL
En el archivo `.env`, la URL apunta a `127.0.0.1`.
- **Impacto**: Dentro de un contenedor Docker, `127.0.0.1` se refiere al propio contenedor del backend, no al contenedor de la base de datos.
- **Solución**: Debe cambiarse a `postgres` para uso con Docker: `postgresql+asyncpg://ozmar:ozmar_sport_2026@postgres:5432/ozmar_sport`.

---

## 2. Base de Datos (Schema Drift)
### ❗ Desfase de Columnas
Se han detectado scripts de "parche" (`fix_schema.py`) que intentan añadir columnas faltantes en las tablas `matches` y `predictions`:
- `home_xg`, `away_xg`, `predicted_score_away`, `predicted_score_home`, etc.
- **Impacto**: El backend asume que estas columnas existen, pero Alembic parece haber fallado en crearlas automáticamente.

### 🔑 Problemas de Ownership
El archivo `fix_owner.sql` indica que las tablas fueron creadas con un usuario distinto o permisos insuficientes para el usuario `ozmar`.
- **Impacto**: Errores de "Permission Denied" en operaciones de escritura de predicciones.

---

## 3. Frontend (TypeScript/React)
### ✅ Error de Sintaxis en Header.tsx (Solucionado)
Se detectó un error de parseo en `ozmar-sport/frontend/src/components/dashboard/Header.tsx:109`.
- **Error**: Uso directo de `>>` dentro de un `<span>`.
- **Acción Tomada**: Se escaparon los caracteres como `{">> "}`. La compilación ahora debería avanzar.

### ❗ Errores de Tipado (TypeScript)
Además del error sintáctico ya corregido, el comando `typecheck` revela varios errores de tipos que impedirán el build de producción:
*   **LiveTicker.tsx**: Errores en la asignación de objetos de equipo (se espera `{ name: string }` pero se recibe `string`).
*   **PredictionCard.tsx**: Comparación inválida entre tipos de suscripción (`"free" | undefined` vs `"premium"`).
*   **useAuth.ts**: Problema similar de solapamiento de tipos en la verificación de planes.

---

## 4. Backend (Lógica y Servicios)
### 🔌 Error de Conectividad (ECONNREFUSED)
El frontend reporta fallos al conectar con la API en `http://localhost:8000`.
- **Causa**: El backend no logra iniciar porque espera que la base de datos esté "healthy" en Docker, lo cual está bloqueado por el conflicto de puertos.

### 🤖 Dependencia de IA (Ollama)
El stack depende de Ollama para la generación de narrativas.
- **Estado**: Falta verificar si el modelo `llama3.2:1b` está descargado en el contenedor de Ollama una vez que este logre iniciar.

---

## Próximos Pasos Sugeridos
1. **Liberar Puertos**: Detener servicios locales de Postgres/Redis en Windows.
2. **Actualizar .env**: Cambiar `127.0.0.1` por `postgres` en la `DATABASE_URL`.
3. **Levantar Stack**: Ejecutar `docker-compose up --build`.
4. **Sincronizar DB**: Una vez arriba, ejecutar `docker-compose exec backend python fix_schema.py` para asegurar que las tablas tengan todas las columnas necesarias.
