'use client'

import { useEffect, useState, useRef, useCallback } from 'react'

interface UseIdleDetectionOptions {
  idleTime?: number // Time in milliseconds before considering user idle
  events?: string[] // Events to track for user activity
}

interface UseIdleDetectionReturn {
  isIdle: boolean
  lastActiveTime: number
  resetIdle: () => void
}

/**
 * Hook to detect when user is idle (no keyboard/mouse activity)
 * @param options Configuration options
 * @returns Object with idle state and controls
 */
export function useIdleDetection({
  idleTime = 5 * 60 * 1000, // Default: 5 minutes
  events = [
    'mousedown',
    'mousemove', 
    'keypress',
    'keydown',
    'scroll',
    'touchstart',
    'click',
    'contextmenu',
    'dblclick',
    'wheel',
    'pointerdown',
    'pointermove'
  ]
}: UseIdleDetectionOptions = {}): UseIdleDetectionReturn {
  const [isIdle, setIsIdle] = useState(false)
  const [lastActiveTime, setLastActiveTime] = useState(Date.now())
  const timeoutRef = useRef<NodeJS.Timeout | null>(null)
  const lastActiveRef = useRef(Date.now())

  // Reset idle state and update last active time
  const resetIdle = useCallback(() => {
    const now = Date.now()
    setIsIdle(false)
    setLastActiveTime(now)
    lastActiveRef.current = now

    // Clear existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }

    // Set new timeout
    timeoutRef.current = setTimeout(() => {
      setIsIdle(true)
    }, idleTime)
  }, [idleTime])

  // Handle user activity
  const handleActivity = useCallback(() => {
    // Throttle activity updates to avoid excessive state changes
    const now = Date.now()
    if (now - lastActiveRef.current > 1000) { // Only update every second
      resetIdle()
    }
  }, [])

  useEffect(() => {
    // Initialize idle timeout
    resetIdle()

    // Add event listeners for user activity
    events.forEach(event => {
      document.addEventListener(event, handleActivity, { passive: true })
    })

    // Cleanup function
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
      
      events.forEach(event => {
        document.removeEventListener(event, handleActivity)
      })
    }
  }, [events, handleActivity])

  // Update timeout when idleTime changes
  useEffect(() => {
    resetIdle()
  }, [idleTime])

  return {
    isIdle,
    lastActiveTime,
    resetIdle
  }
}

export default useIdleDetection