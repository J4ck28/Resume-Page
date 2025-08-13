'use client'

import Image from 'next/image'
import { cn } from '@/lib/utils'
import { useOptimizedImage } from '@/hooks/useOptimizedImage'

interface OptimizedImageProps {
  src: string
  alt: string
  width?: number
  height?: number
  className?: string
  containerClassName?: string
  fallback?: string
  priority?: boolean
  loading?: 'lazy' | 'eager'
  placeholder?: 'blur' | 'empty'
  blurDataURL?: string
  sizes?: string
  fill?: boolean
  quality?: number
  preload?: boolean
  showLoadingState?: boolean
}

/**
 * Optimized Image component with built-in loading states and error handling
 */
export function OptimizedImage({
  src,
  alt,
  width,
  height,
  className,
  containerClassName,
  fallback = '/fallback.svg',
  priority = false,
  loading = 'lazy',
  placeholder,
  blurDataURL,
  sizes,
  fill = false,
  quality = 85,
  preload = false,
  showLoadingState = true,
  ...props
}: OptimizedImageProps) {
  const {
    imageSrc,
    imageState,
    handlers,
    shouldShowPlaceholder
  } = useOptimizedImage({
    src,
    fallback,
    priority,
    preload
  })

  const containerProps = {
    className: cn(
      'relative overflow-hidden',
      fill && 'w-full h-full',
      containerClassName
    ),
    style: fill ? undefined : { width, height }
  }

  const imageProps = {
    src: imageSrc,
    alt,
    className: cn(
      'transition-opacity duration-300',
      imageState.loaded ? 'opacity-100' : 'opacity-0',
      className
    ),
    onLoad: handlers.onLoad,
    onError: handlers.onError,
    onLoadStart: handlers.onLoadStart,
    priority: priority || undefined,
    loading: priority ? undefined : loading,
    placeholder,
    blurDataURL,
    sizes,
    quality,
    ...props
  }

  if (fill) {
    return (
      <div {...containerProps}>
        {shouldShowPlaceholder && showLoadingState && (
          <div className="absolute inset-0 bg-gray-200 dark:bg-gray-800 animate-pulse" />
        )}
        <Image {...imageProps} fill />
      </div>
    )
  }

  return (
    <div {...containerProps}>
      {shouldShowPlaceholder && showLoadingState && (
        <div 
          className="absolute inset-0 bg-gray-200 dark:bg-gray-800 animate-pulse"
          style={{ width, height }}
        />
      )}
      <Image {...imageProps} width={width} height={height} />
    </div>
  )
}

/**
 * Logo variant with common defaults
 */
export function OptimizedLogo({
  priority = true,
  quality = 95,
  loading = 'eager',
  ...props
}: OptimizedImageProps) {
  return (
    <OptimizedImage
      priority={priority}
      quality={quality}
      loading={loading}
      {...props}
    />
  )
}

/**
 * Company logo variant with common defaults
 */
export function OptimizedCompanyLogo({
  quality = 90,
  showLoadingState = true,
  sizes = '(max-width: 768px) 40px, 56px',
  ...props
}: OptimizedImageProps) {
  return (
    <OptimizedImage
      quality={quality}
      showLoadingState={showLoadingState}
      sizes={sizes}
      {...props}
    />
  )
}