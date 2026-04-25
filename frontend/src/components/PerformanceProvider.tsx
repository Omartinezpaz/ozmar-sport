'use client';

import { useEffect } from 'react';
import { initPerformanceMonitoring } from '@/lib/vitals';

/**
 * PROVIDER DE RENDIMIENTO (Performance Max)
 * Envuelve la aplicación para activar el monitoreo silencioso de Core Web Vitals.
 */
export function PerformanceProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Activamos el monitoreo nativo solo tras el montaje exitoso en el cliente
    initPerformanceMonitoring();
  }, []);

  return <>{children}</>;
}
