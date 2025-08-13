'use client'

import Image from 'next/image'
import { useTheme } from 'next-themes'
import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'
import { useImagePerformanceTracking } from '@/lib/image-performance'

interface HuntierLogoProps {
  width?: number
  height?: number
  className?: string
  priority?: boolean
}

export function HuntierLogo({ 
  width = 120, 
  height = 32, 
  className,
  priority = false 
}: HuntierLogoProps) {
  const { theme, resolvedTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [imageLoaded, setImageLoaded] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const isDark = resolvedTheme === 'dark'
  const logoSrc = isDark ? '/Huntier-new-white.png' : '/Huntier-new-black.png'
  
  const performanceTracking = useImagePerformanceTracking(logoSrc)

  const handleImageLoad = () => {
    setImageLoaded(true)
    performanceTracking.recordSuccess()
  }

  const handleImageError = () => {
    setImageLoaded(false)
    performanceTracking.recordError()
  }

  const handleLoadStart = () => {
    performanceTracking.startTracking()
  }

  // Prevent hydration mismatch by showing a placeholder until mounted
  if (!mounted) {
    return (
      <div 
        className={cn("bg-gray-200", className)}
        style={{ width: `${width}px`, height: `${height}px` }}
      />
    )
  }

  return (
    <div className="relative" style={{ width: `${width}px`, height: `${height}px` }}>
      {!imageLoaded && (
        <div 
          className={cn("absolute inset-0 bg-gray-200", className)}
        />
      )}
      <Image
        src={logoSrc}
        alt="Huntier Logo"
        width={width}
        height={height}
        className={cn(
          "h-auto transition-opacity duration-300",
          imageLoaded ? "opacity-100" : "opacity-0",
          className
        )}
        onLoadStart={handleLoadStart}
        onLoad={handleImageLoad}
        onError={handleImageError}
        priority={priority}
        sizes="(max-width: 640px) 80px, 120px"
        quality={95}
      />
    </div>
  )
}