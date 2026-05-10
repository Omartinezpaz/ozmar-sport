'use client';

import { ReactNode } from 'react';
import { useHydration } from '@/hooks/useHydration';

/**
 * Componente envoltorio que solo renderiza su contenido en el cliente.
 * Utiliza el hook useHydration para evitar errores de hidratación.
 */
export default function Mounted({ children }: { children: ReactNode }) {
  const mounted = useHydration();

  if (!mounted) {
    return null;
  }

  return <>{children}</>;
}
