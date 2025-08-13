import { useState, useEffect, useCallback } from 'react'

interface UseOptimizedImageOptions {
  src: string
  fallback?: string
  priority?: boolean
  preload?: boolean
}

interface ImageState {
  loaded: boolean
  error: boolean
  loading: boolean
}

export function useOptimizedImage({
  src,
  fallback,
  priority = false,
  preload = false
}: UseOptimizedImageOptions) {
  const [state, setState] = useState<ImageState>({
    loaded: false,
    error: false,
    loading: false
  })

  const handleLoadStart = useCallback(() => {
    setState(prev => ({ ...prev, loading: true, error: false }))
  }, [])

  const handleLoad = useCallback(() => {
    setState({ loaded: true, loading: false, error: false })
  }, [])

  const handleError = useCallback(() => {
    setState({ loaded: false, loading: false, error: true })
  }, [])

  // Preload image if requested
  useEffect(() => {
    if (preload && src) {
      const img = new Image()
      img.onload = handleLoad
      img.onerror = handleError
      img.src = src
      setState(prev => ({ ...prev, loading: true }))
    }
  }, [src, preload, handleLoad, handleError])

  // Reset state when src changes
  useEffect(() => {
    setState({ loaded: false, error: false, loading: false })
  }, [src])

  const imageSrc = state.error && fallback ? fallback : src

  return {
    imageSrc,
    imageState: state,
    handlers: {
      onLoadStart: handleLoadStart,
      onLoad: handleLoad,
      onError: handleError
    },
    shouldShowPlaceholder: !state.loaded && !state.error,
    priority
  }
}

// Hook for managing multiple images
export function useImageBatch(images: string[]) {
  const [loadedImages, setLoadedImages] = useState<Set<string>>(new Set())
  const [failedImages, setFailedImages] = useState<Set<string>>(new Set())

  const markAsLoaded = useCallback((src: string) => {
    setLoadedImages(prev => new Set([...prev, src]))
  }, [])

  const markAsFailed = useCallback((src: string) => {
    setFailedImages(prev => new Set([...prev, src]))
  }, [])

  const isLoaded = useCallback((src: string) => loadedImages.has(src), [loadedImages])
  const isFailed = useCallback((src: string) => failedImages.has(src), [failedImages])

  return {
    markAsLoaded,
    markAsFailed,
    isLoaded,
    isFailed,
    allLoaded: images.every(img => loadedImages.has(img)),
    loadedCount: loadedImages.size,
    totalCount: images.length
  }
}