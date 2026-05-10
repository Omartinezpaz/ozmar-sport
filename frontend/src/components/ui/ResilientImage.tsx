'use client';

import Image, { ImageProps } from 'next/image';
import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';

interface ResilientImageProps extends Omit<ImageProps, 'src'> {
  src: string;
  fallbackSrc?: string;
}

/**
 * COMPONENTE DE IMAGEN RESILIENTE (Versión Pro v2)
 * Maneja fallos de carga con fallback local y optimiza el LCP mediante 'priority' nativo.
 */
export const ResilientImage = ({ 
  src, 
  fallbackSrc = '/images/ozmar-placeholder.svg', 
  alt, 
  className,
  priority = false,
  ...props 
}: ResilientImageProps) => {
  const [imgSrc, setImgSrc] = useState(src);
  const [isError, setIsError] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  return (
    <div className={cn("relative overflow-hidden w-full h-full", className)}>
      <Image
        {...props}
        src={imgSrc}
        alt={alt}
        priority={priority}
        loading={priority ? 'eager' : 'lazy'}
        onLoad={() => setIsLoaded(true)}
        onError={() => {
          if (!isError) {
            if (process.env.NODE_ENV === 'development') {
              console.warn(`[OZMAR] Image fallback: ${src} -> ${fallbackSrc}`);
            }
            setImgSrc(fallbackSrc);
            setIsError(true);
          }
        }}
        className={cn(
            "object-cover w-full h-full transition-all duration-500", 
            !isLoaded && "animate-pulse bg-slate-800 scale-105",
            isLoaded && "opacity-100 scale-100",
            className
        )}
      />
    </div>
  );
};
