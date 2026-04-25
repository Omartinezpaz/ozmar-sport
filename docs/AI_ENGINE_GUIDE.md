# Ozmar Sport — Guía del Motor de IA v2.0 (Premium)

Este documento detalla la arquitectura y el funcionamiento del motor de predicciones de Ozmar Sport tras la actualización a la Fase 2.

## 1. Arquitectura Ensemble Híbrida
El motor ya no depende de una sola lógica. Ahora utiliza un **Ensemble** que combina:

*   **Modelo Estadístico (60%):** Implementación del algoritmo **Dixon-Coles** (basado en distribución de Poisson con ajuste por independencia temporal). Calcula probabilidades de goles basadas en ELO y rendimiento histórico.
*   **Modelo de Machine Learning (40%):** Simulación de arquitectura **XGBoost** que analiza variables complejas como el "Power Gap" de ELO, forma reciente (GF/GA avg) y fatiga de los equipos.

## 2. Componentes del Pipeline

### A. Feature Engineer (`ai/features.py`)
Encargado de alimentar los modelos con datos frescos de la DB:
*   **ELO Ratings:** Ratings dinámicos que se actualizan tras cada partido.
*   **Forma (L5):** Promedio de goles a favor y en contra en los últimos 5 encuentros.
*   **Alineaciones:** (En desarrollo) Impacto de bajas clave.

### B. Sistema ELO Dinámico (`services/elo_service.py`)
Implementación personalizada de la fórmula ELO adaptada al fútbol:
*   **Ventaja de Campo:** Ajuste de +100 puntos de rating para el local en el cálculo de expectativa.
*   **G-Factor:** Multiplicador por margen de victoria (las victorias por 3+ goles otorgan más puntos ELO).
*   **Retroalimentación Continua:** El sistema se auto-calibra automáticamente cuando el `DataIngestionService` detecta un partido finalizado.

### C. Análisis Narrativo LLM (`ai/llm.py`)
Integración con modelos de lenguaje (Mistral-7B vía Ollama) para traducir la probabilidad matemática a un lenguaje humano y táctico en español, proporcionando contexto a los usuarios Premium.

## 3. Métricas de Confianza
El `confidence_score` se calcula mediante el **Coeficiente de Dispersión Probabilística**. Si las probabilidades de los modelos divergen mucho entre sí, la confianza baja. Si ambos modelos (Poisson y ML) apuntan al mismo resultado con claridad, la confianza sube hasta el 95%.

## 4. Automatización
*   **Task diaria (06:00 UTC):** Genera predicciones para todos los partidos relevantes del día.
*   **Task de Radar (cada 5m):** Escanea cuotas en busca de **Value Bets** (donde la probabilidad calculada por nuestra IA es mayor que la implícita en la cuota del mercado).
