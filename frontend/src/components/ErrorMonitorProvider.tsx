'use client';

import React, { useEffect } from 'react';

/**
 * Monitor Global de Errores para OZMAR-SPORT
 * Captura excepciones no manejadas y fallos de red en producción.
 */
export function ErrorMonitorProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Solo activar en producción para no interferir con el overlay de Next.js en dev
    if (process.env.NODE_ENV !== 'production') return;

    const handleError = (event: ErrorEvent) => {
      console.error(' [OZMAR-MONITOR] Error Detectado:', event.error);
      // Aquí se integraría Sentry/LogRocket en el futuro
    };

    const handleRejection = (event: PromiseRejectionEvent) => {
      console.warn(' [OZMAR-MONITOR] Promesa Rechazada:', event.reason);
    };

    window.addEventListener('error', handleError);
    window.addEventListener('unhandledrejection', handleRejection);

    return () => {
      window.removeEventListener('error', handleError);
      window.removeEventListener('unhandledrejection', handleRejection);
    };
  }, []);

  return <>{children}</>;
}
