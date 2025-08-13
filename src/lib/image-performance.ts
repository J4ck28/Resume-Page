/**
 * Image performance monitoring utilities
 */

interface ImageLoadMetrics {
  src: string
  loadTime: number
  size?: number
  success: boolean
  timestamp: number
}

class ImagePerformanceMonitor {
  private static instance: ImagePerformanceMonitor
  private metrics: ImageLoadMetrics[] = []
  private loadStartTimes = new Map<string, number>()

  static getInstance(): ImagePerformanceMonitor {
    if (!ImagePerformanceMonitor.instance) {
      ImagePerformanceMonitor.instance = new ImagePerformanceMonitor()
    }
    return ImagePerformanceMonitor.instance
  }

  startTracking(src: string): void {
    this.loadStartTimes.set(src, performance.now())
  }

  recordLoad(src: string, success: boolean = true): void {
    const startTime = this.loadStartTimes.get(src)
    if (!startTime) return

    const loadTime = performance.now() - startTime
    this.loadStartTimes.delete(src)

    this.metrics.push({
      src,
      loadTime,
      success,
      timestamp: Date.now()
    })

    // Keep only last 100 metrics
    if (this.metrics.length > 100) {
      this.metrics = this.metrics.slice(-100)
    }

    // Log slow images in development
    if (process.env.NODE_ENV === 'development' && loadTime > 1000) {
      console.warn(`Slow image load: ${src} took ${loadTime.toFixed(2)}ms`)
    }
  }

  getMetrics(): ImageLoadMetrics[] {
    return [...this.metrics]
  }

  getAverageLoadTime(): number {
    if (this.metrics.length === 0) return 0
    const successfulLoads = this.metrics.filter(m => m.success)
    const total = successfulLoads.reduce((sum, m) => sum + m.loadTime, 0)
    return total / successfulLoads.length
  }

  getFailureRate(): number {
    if (this.metrics.length === 0) return 0
    const failures = this.metrics.filter(m => !m.success).length
    return failures / this.metrics.length
  }

  getSlowestImages(count: number = 5): ImageLoadMetrics[] {
    return this.metrics
      .filter(m => m.success)
      .sort((a, b) => b.loadTime - a.loadTime)
      .slice(0, count)
  }

  clear(): void {
    this.metrics = []
    this.loadStartTimes.clear()
  }
}

export const imageMonitor = ImagePerformanceMonitor.getInstance()

// Hook for tracking image performance
export function useImagePerformanceTracking(src: string) {
  const startTracking = () => imageMonitor.startTracking(src)
  const recordSuccess = () => imageMonitor.recordLoad(src, true)
  const recordError = () => imageMonitor.recordLoad(src, false)

  return {
    startTracking,
    recordSuccess,
    recordError,
    onLoadStart: startTracking,
    onLoad: recordSuccess,
    onError: recordError
  }
}

// Critical image preloader
export function preloadCriticalImages(images: string[]): Promise<void[]> {
  const promises = images.map(src => {
    return new Promise<void>((resolve, reject) => {
      const img = new Image()
      
      imageMonitor.startTracking(src)
      
      img.onload = () => {
        imageMonitor.recordLoad(src, true)
        resolve()
      }
      
      img.onerror = () => {
        imageMonitor.recordLoad(src, false)
        reject(new Error(`Failed to preload ${src}`))
      }
      
      img.src = src
    })
  })

  return Promise.allSettled(promises).then(() => [])
}

// Generate performance report
export function generateImagePerformanceReport() {
  const metrics = imageMonitor.getMetrics()
  const averageLoadTime = imageMonitor.getAverageLoadTime()
  const failureRate = imageMonitor.getFailureRate()
  const slowestImages = imageMonitor.getSlowestImages()

  return {
    totalImages: metrics.length,
    averageLoadTime: Math.round(averageLoadTime),
    failureRate: Math.round(failureRate * 100),
    slowestImages: slowestImages.map(m => ({
      src: m.src,
      loadTime: Math.round(m.loadTime)
    })),
    recommendations: generateRecommendations(averageLoadTime, failureRate, slowestImages)
  }
}

function generateRecommendations(
  avgLoadTime: number, 
  failureRate: number, 
  slowImages: ImageLoadMetrics[]
): string[] {
  const recommendations: string[] = []

  if (avgLoadTime > 500) {
    recommendations.push('Consider optimizing image sizes and formats')
  }

  if (failureRate > 0.05) {
    recommendations.push('Check image URLs and consider adding fallbacks')
  }

  if (slowImages.length > 0) {
    recommendations.push('Consider preloading or lazy loading for slow images')
  }

  return recommendations
}