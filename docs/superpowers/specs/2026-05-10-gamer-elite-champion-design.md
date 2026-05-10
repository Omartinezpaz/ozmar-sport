# Especificación de Diseño: World Cup Elite Champion Card (Gamer Edition)

**Fecha**: 2026-05-10
**Estado**: En Revisión
**Autor**: Antigravity (Senior Sports UI/UX Designer)
**Tema**: Visualización premium del campeón final del Mundial 2026 con estética "Gamer Elite" y sistema de rangos dinámico.

## 1. Visión General
Transformar el componente `WorldCupWinnerCard` en una experiencia inmersiva de alta fidelidad que celebre al ganador del torneo mediante una estética inspirada en los e-sports de alto nivel ("Dark Elite"), integrando datos analíticos del motor Dixon-Coles y efectos visuales reactivos.

## 2. Sistema de Rangos (Dynamic Tiering)
El componente asignará un "Tier" visual basado en la probabilidad de victoria (`winProbability`):

| Tier | Rango de Probabilidad | Color Primario | Efectos Adicionales |
| :--- | :--- | :--- | :--- |
| **Elite** | > 80% | `#10b981` (Emerald) | Destellos Cyan, Confeti Diamante |
| **Legendary** | 65% - 80% | `#f59e0b` (Amber) | Glow tipo "Gold Ember", Partículas de fuego |
| **Contender** | < 65% | `#f43f5e` (Rose) | Pulso de energía roja, Estética de "Underdog" |

## 3. Arquitectura del Componente

### 3.1. Estructura Visual
- **Backdrop Inmersivo**: Gradientes radiales ultra-oscuros (`#04070a`) con una malla táctica animada y scanlines sutiles.
- **Card Principal**: Estructura de "Glassmorphism" con bordes de neón reactivos al movimiento del ratón (3D Tilt).
- **HUD Técnico**: Superposición de metadatos (Simulation ID, Algorithm Version, Latency) en tipografía monoespaciada (`JetBrains Mono`).

### 3.2. Animaciones Clave (Framer Motion)
1. **Text Decoding**: El nombre del campeón se revelará mediante un efecto de caracteres aleatorios que se estabilizan en 800ms.
2. **Floating Trophy**: El trofeo tendrá un movimiento de levitación suave con órbitas giratorias a su alrededor.
3. **Data Pulse**: Las métricas (Elo, xG) parpadearán sutilmente cuando los datos se consideren "vivos".

## 4. Detalles de Implementación

### 4.1. Tecnologías
- **Next.js 14 / React**: Estructura base.
- **Tailwind CSS**: Estilizado con variables dinámicas de color.
- **Framer Motion**: Orquestación de animaciones complejas.
- **Canvas-confetti**: Celebración final personalizada por Tier.

### 4.2. Props y Estado
```typescript
interface WorldCupWinnerCardProps {
  winner: WC_Team | null;
  winProbability: number; // Nueva prop para determinar el Tier
  technicalStats: {
    elo: number;
    avgXG: number;
    confidence: number;
  };
}
```

## 5. Accesibilidad y Rendimiento
- **Rendimiento**: Uso de `requestAnimationFrame` para animaciones pesadas y limpieza de intervalos de confetti.
- **Responsive**: Layout optimizado para móvil (stack vertical) y desktop (grid expandido).
- **Contraste**: Mantenimiento de ratios de contraste elevados sobre fondo oscuro para legibilidad de datos técnicos.

## 6. Próximos Pasos
1. Refactorizar `WorldCupWinnerCard.tsx` para aceptar las nuevas props.
2. Implementar el hook de "Text Decoding".
3. Configurar el sistema de temas dinámicos basado en el Tier.
4. Validar animaciones de confetti por color de rango.
