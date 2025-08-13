'use client'

import React from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { isAdmin, hasAdminPermission } from '@/lib/auth'
import { extractLanguageFromPath, buildLocalizedPath } from '@/lib/navigation'

interface AdminProtectedRouteProps {
  children: React.ReactNode
  requiredPermission?: string
  fallbackUrl?: string
  loadingComponent?: React.ComponentType
}

// Loading component for admin routes
const AdminLoadingComponent: React.FC = () => (
  <div className="min-h-screen flex items-center justify-center bg-background">
    <div className="flex items-center gap-3">
      <div className="animate-spin rounded-full h-8 w-8 border-2 border-red-600 border-t-transparent"></div>
      <span className="text-sm text-muted-foreground">Verifying admin access...</span>
    </div>
  </div>
)

// Unauthorized access component
const UnauthorizedComponent: React.FC = () => (
  <div className="min-h-screen bg-gradient-to-b from-background via-background to-red-50/40 dark:from-background dark:via-background dark:to-red-950/30 py-8 lg:py-12 relative flex flex-col">
    <div className="absolute inset-0 pointer-events-none select-none">
      <div className="absolute top-0 left-0 right-0 w-[95%] h-96 bg-gradient-to-br from-red-300/25 via-red-200/20 to-transparent dark:from-red-700/20 dark:via-red-800/15 dark:to-transparent blur-[120px] transform -translate-y-1/4 rounded-full mx-auto"></div>
    </div>

    <div className="container max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 flex-1 flex flex-col justify-center">
      <div className="text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 mb-6 bg-red-50/80 dark:bg-red-900/30 border border-red-200/80 dark:border-red-800/80 rounded-full backdrop-blur-sm shadow-sm">
          <span className="flex h-2 w-2 relative">
            <span className="relative inline-flex rounded-full h-2 w-2 bg-red-600"></span>
          </span>
          <span className="text-sm font-medium text-red-600 dark:text-red-400">
            Access Denied
          </span>
        </div>

        <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold tracking-tight mb-4 bg-clip-text text-transparent bg-gradient-to-r from-red-600 via-red-500 to-red-400">
          Admin Access Required
        </h1>
        <p className="text-base md:text-lg text-muted-foreground max-w-[650px] mx-auto leading-relaxed mb-8">
          You don't have permission to access this admin area. Please contact your administrator if you believe this is an error.
        </p>
        
        <button 
          onClick={() => window.history.back()} 
          className="inline-flex items-center px-6 py-3 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm bg-white dark:bg-gray-800 text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
        >
          ← Go Back
        </button>
      </div>
    </div>
  </div>
)

/**
 * AdminProtectedRoute - Protects admin-only routes with smart session validation
 */
export function AdminProtectedRoute({
  children,
  requiredPermission,
  fallbackUrl = '/jobs',
  loadingComponent: LoadingComponent = AdminLoadingComponent
}: AdminProtectedRouteProps): React.ReactElement {
  const { user, loading, isAuthenticated, refreshUser } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  const lang = extractLanguageFromPath(pathname)
  const [validatingSession, setValidatingSession] = useState(false)
  const [sessionValid, setSessionValid] = useState(false)

  // Smart session validation on route entry
  const validateAdminSession = async () => {
    if (!isAuthenticated || !user) return false

    try {
      setValidatingSession(true)
      
      // Call admin auth endpoint to validate session and admin status
      const response = await fetch('/api/admin/auth', {
        method: 'GET',
        credentials: 'include'
      })

      if (response.ok) {
        const result = await response.json()
        if (result.success && result.isAdmin) {
          setSessionValid(true)
          return true
        }
      }
      
      // If validation failed, try to refresh user data
      console.log('Admin session validation failed, refreshing user data...')
      await refreshUser()
      return false
      
    } catch (error) {
      console.error('Admin session validation error:', error)
      return false
    } finally {
      setValidatingSession(false)
    }
  }

  useEffect(() => {
    if (loading) return // Wait for auth state to load

    // First check: user must be authenticated
    if (!isAuthenticated || !user) {
      const langFallbackUrl = buildLocalizedPath(lang, fallbackUrl.replace('/', ''))
      router.push(langFallbackUrl)
      return
    }

    // Second check: user must be admin (simplified check)
    if (user.role !== 'admin') {
      const langFallbackUrl = buildLocalizedPath(lang, fallbackUrl.replace('/', ''))
      router.push(langFallbackUrl)
      return
    }

    // Third check: validate admin session on route entry
    if (!sessionValid && !validatingSession) {
      validateAdminSession().then((valid) => {
        if (!valid) {
          console.warn('Admin session validation failed, redirecting to fallback')
          const langFallbackUrl = buildLocalizedPath(lang, fallbackUrl.replace('/', ''))
          router.push(langFallbackUrl)
        }
      })
    }
  }, [isAuthenticated, user, loading, fallbackUrl, router, lang, sessionValid, validatingSession])

  // Validate session when pathname changes (navigation between admin routes)
  useEffect(() => {
    if (isAuthenticated && user?.role === 'admin' && !loading) {
      setSessionValid(false) // Reset validation state for new route
      validateAdminSession()
    }
  }, [pathname])

  // Show loading while checking authentication or validating session
  if (loading || validatingSession) {
    return <LoadingComponent />
  }

  // Show minimal loading if not authenticated (while redirecting)
  if (!isAuthenticated || !user) {
    return <LoadingComponent />
  }

  // Show unauthorized if not admin (will redirect via useEffect)
  if (user.role !== 'admin') {
    return <LoadingComponent />
  }

  // Show loading if session validation hasn't completed yet
  if (!sessionValid) {
    return <LoadingComponent />
  }

  // User is admin with valid session - allow access
  return <>{children}</>
}

export default AdminProtectedRoute