"use client";

import { useState, useEffect } from 'react';

/**
 * Hook para manejar la hidratación de forma segura en Next.js.
 * Evita errores de "Hydration Mismatch" asegurando que el contenido
 * que depende del cliente solo se renderice después del montaje.
 */
export function useHydration() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return mounted;
}
