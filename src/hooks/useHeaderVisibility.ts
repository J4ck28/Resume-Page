import { useState, useEffect, useRef, useCallback } from 'react'

interface UseHeaderVisibilityOptions {
  threshold?: number
  rootMargin?: string
  dependencies?: any[]
  throttleMs?: number
}

interface UseHeaderVisibilityReturn {
  headerRef: React.RefObject<HTMLDivElement>
  isHeaderVisible: boolean
  getStickyContainerClasses: (baseClasses: string, fixedClasses: string) => string
}

/**
 * Custom hook for tracking header visibility and providing sticky behavior
 * @param options Configuration options for IntersectionObserver
 * @returns Object with headerRef, visibility state, and utility function for classes
 */
export function useHeaderVisibility(options: UseHeaderVisibilityOptions = {}): UseHeaderVisibilityReturn {
  const {
    threshold = 0.1,
    rootMargin = '-50px 0px 0px 0px',
    dependencies = [],
    throttleMs = 100
  } = options

  const [isHeaderVisible, setIsHeaderVisible] = useState(true)
  const headerRef = useRef<HTMLDivElement>(null)
  const lastUpdateTime = useRef(0)

  // Throttled callback to prevent excessive state updates
  const throttledSetHeaderVisible = useCallback((visible: boolean) => {
    const now = Date.now()
    if (now - lastUpdateTime.current >= throttleMs) {
      setIsHeaderVisible(visible)
      lastUpdateTime.current = now
    }
  }, [throttleMs])

  useEffect(() => {
    // Only set up observer if dependencies are met (e.g., data is loaded)
    if (dependencies.length > 0 && dependencies.some(dep => !dep)) {
      return
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        throttledSetHeaderVisible(entry.isIntersecting)
      },
      { 
        threshold,
        rootMargin
      }
    )

    if (headerRef.current) {
      observer.observe(headerRef.current)
    }

    return () => observer.disconnect()
  }, [...dependencies, throttledSetHeaderVisible])

  const getStickyContainerClasses = (baseClasses: string, fixedClasses: string): string => {
    return `${baseClasses} transition-all duration-300 ${!isHeaderVisible ? fixedClasses : 'relative'}`
  }

  return {
    headerRef,
    isHeaderVisible,
    getStickyContainerClasses
  }
}