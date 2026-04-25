'use client';

import Image, { ImageProps } from 'next/image';
import { useState } from 'react';
import { cn } from '@/lib/utils';

interface OptimizedImageProps extends ImageProps {
  containerClassName?: string;
}

/**
 * DEFAULT EXPORT: OptimizedImage (Componente de React)
 * 'use client' garantizado en la primera línea.
 */
export default function OptimizedImage({
  src,
  alt,
  width,
  height,
  className,
  containerClassName,
  priority = false,
  ...props
}: OptimizedImageProps) {
  const [isLoading, setLoading] = useState(true);

  return (
    <div className={cn(
      "overflow-hidden bg-slate-900/50 relative",
      isLoading ? "animate-pulse" : "",
      containerClassName
    )}>
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        priority={priority}
        className={cn(
          "duration-700 ease-in-out",
          isLoading ? "scale-105 blur-lg" : "scale-100 blur-0",
          className
        )}
        onLoad={() => setLoading(false)}
        {...props}
      />
    </div>
  );
}
