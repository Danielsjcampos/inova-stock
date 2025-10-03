"use client";

import React from 'react';
import { useLazyImage } from '@/lib/performance-utils';
import { cn } from '@/lib/utils';

interface LazyImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  placeholder?: string;
  fallback?: React.ReactNode;
  loadingComponent?: React.ReactNode;
}

export function LazyImage({
  src,
  placeholder,
  fallback,
  loadingComponent,
  className,
  alt,
  ...props
}: LazyImageProps) {
  const { imgRef, imageSrc, isLoaded, isError, isInView } = useLazyImage(src, placeholder);

  if (isError && fallback) {
    return <>{fallback}</>;
  }

  return (
    <div ref={imgRef} className={cn("relative overflow-hidden", className)}>
      {!isLoaded && isInView && loadingComponent && (
        <div className="absolute inset-0 flex items-center justify-center bg-muted">
          {loadingComponent}
        </div>
      )}
      
      <img
        src={imageSrc}
        alt={alt}
        className={cn(
          "transition-opacity duration-300",
          isLoaded ? "opacity-100" : "opacity-0",
          className
        )}
        {...props}
      />
    </div>
  );
}