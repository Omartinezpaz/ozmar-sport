# 🏃 PERFORMANCE RUNBOOK - OZMAR SPORT

Este documento contiene las directrices y protocolos para mantener OZMAR SPORT en niveles de rendimiento de élite (Lighthouse ≥ 92).

## 🚀 Estrategias de Carga
1.  **Imágenes**: Usar SIEMPRE `<OptimizedImage />`. No subir imágenes > 500KB.
2.  **Fuentes**: Las fuentes Bebas y Barlow están auto-alojadas y configuradas con `display: swap`.
3.  **Third-party Scripts**: Solo cargar scripts externos (Stripe, etc.) usando `next/script` con estrategia `lazyOnload` o `afterInteractive`.

## ⚡ Edge & Caching
- Los endpoints críticos de analítica pasan por el **Edge Proxy** (`/api/v1/analytics/[userId]`).
- Usar `next: { revalidate: X }` en todas las llamadas fetch del servidor.
- Tiempos de revalidación sugeridos:
    - Resultados en vivo: `60` segundos.
    - Cuotas / Predicciones: `300` segundos.
    - Stats históricas: `1800` segundos.

## 📊 Monitoreo (RUM)
Consulte las métricas reales en el Dashboard de Telemetría (Fase 25).
- **LCP Meta**: < 1.8s
- **FID Meta**: < 50ms
- **CLS Meta**: < 0.05

## 🔧 Solución de Problemas (Troubleshooting)
1.  **LCP Alto**: Verifique el tamaño de la imagen Hero y asegúrese de que tenga la prop `priority`.
2.  **TBT (Total Blocking Time) Alto**: Revise si hay bucles pesados en componentes cliente. Considere mover cálculos pesados a un Web Worker.
3.  **CLS Detectado**: Asegúrese de que todos los contenedores tengan un `aspect-ratio` o dimensiones `width/height` explícitas.

---
*Última auditoría: 2026-04-21 | Estatus: ÉLITE ⚡*
