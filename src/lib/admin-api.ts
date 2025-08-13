/**
 * Admin API utility with automatic 401/403 error handling and token refresh
 * Provides standardized error handling for all admin API calls
 */

interface AdminApiOptions extends RequestInit {
  skipRetry?: boolean // Skip automatic retry on 401
}

interface AdminApiResponse<T = any> {
  success: boolean
  data?: T
  error?: string
  status: number
  needsReauth?: boolean
}

/**
 * Enhanced fetch wrapper for admin API calls with automatic error handling
 */
export async function adminApiFetch<T = any>(
  url: string, 
  options: AdminApiOptions = {}
): Promise<AdminApiResponse<T>> {
  const { skipRetry = false, ...fetchOptions } = options

  // Ensure credentials are included
  const requestOptions: RequestInit = {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...fetchOptions.headers
    },
    ...fetchOptions
  }

  try {
    const response = await fetch(url, requestOptions)
    const result = await response.json().catch(() => ({}))

    // Handle successful responses
    if (response.ok) {
      return {
        success: true,
        data: result.data || result,
        status: response.status
      }
    }

    // Handle 401 Unauthorized - attempt token refresh unless skipping retry
    if (response.status === 401 && !skipRetry) {
      console.log('Admin API 401 error, attempting token refresh...')
      
      const refreshResponse = await fetch('/api/auth/refresh', {
        method: 'POST',
        credentials: 'include'
      })

      if (refreshResponse.ok) {
        const refreshResult = await refreshResponse.json()
        
        if (refreshResult.success) {
          console.log('Token refresh successful, retrying admin API call...')
          
          // Retry the original request with refreshed tokens
          const retryResponse = await fetch(url, {
            ...requestOptions,
            // Mark as retry to prevent infinite loops
          })
          
          const retryResult = await retryResponse.json().catch(() => ({}))

          if (retryResponse.ok) {
            return {
              success: true,
              data: retryResult.data || retryResult,
              status: retryResponse.status
            }
          } else {
            // If retry still fails, return the error
            return {
              success: false,
              error: retryResult.error || `Admin API error: ${retryResponse.status}`,
              status: retryResponse.status,
              needsReauth: retryResponse.status === 401 || retryResponse.status === 403
            }
          }
        }
      }
      
      // If refresh failed, user needs to re-authenticate
      console.warn('Token refresh failed, user needs to login again')
      return {
        success: false,
        error: 'Session expired. Please log in again.',
        status: 401,
        needsReauth: true
      }
    }

    // Handle 403 Forbidden - insufficient permissions
    if (response.status === 403) {
      return {
        success: false,
        error: result.error || 'Insufficient permissions for this admin action',
        status: 403,
        needsReauth: true
      }
    }

    // Handle other error responses
    return {
      success: false,
      error: result.error || `Admin API error: ${response.status} ${response.statusText}`,
      status: response.status
    }

  } catch (error) {
    console.error('Admin API fetch error:', error)
    
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Network error during admin API call',
      status: 0
    }
  }
}

/**
 * Convenience methods for common admin API operations
 */
export const adminApi = {
  /**
   * GET request with automatic error handling
   */
  get: async <T = any>(url: string, options: AdminApiOptions = {}): Promise<AdminApiResponse<T>> => {
    return adminApiFetch<T>(url, { ...options, method: 'GET' })
  },

  /**
   * POST request with automatic error handling
   */
  post: async <T = any>(url: string, data?: any, options: AdminApiOptions = {}): Promise<AdminApiResponse<T>> => {
    return adminApiFetch<T>(url, {
      ...options,
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined
    })
  },

  /**
   * PUT request with automatic error handling
   */
  put: async <T = any>(url: string, data?: any, options: AdminApiOptions = {}): Promise<AdminApiResponse<T>> => {
    return adminApiFetch<T>(url, {
      ...options,
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined
    })
  },

  /**
   * DELETE request with automatic error handling
   */
  delete: async <T = any>(url: string, options: AdminApiOptions = {}): Promise<AdminApiResponse<T>> => {
    return adminApiFetch<T>(url, { ...options, method: 'DELETE' })
  }
}

/**
 * Hook for handling admin API responses with user feedback
 */
export function useAdminApiError() {
  const handleApiError = (response: AdminApiResponse, customMessage?: string) => {
    if (!response.success) {
      // Show user-friendly error message
      console.error('Admin API Error:', response.error)
      
      // Handle re-authentication needed
      if (response.needsReauth) {
        console.warn('Re-authentication required - redirecting to login')
        
        // Clear any local storage and redirect to login
        if (typeof window !== 'undefined') {
          localStorage.clear()
          window.location.href = '/login'
        }
      }
      
      // Return error for component to handle
      return customMessage || response.error || 'An error occurred'
    }
    
    return null
  }

  const handleCriticalAction = async (actionName: string, apiCall: () => Promise<AdminApiResponse>) => {
    console.log(`Executing critical admin action: ${actionName}`)
    
    const response = await apiCall()
    
    if (response.needsReauth) {
      console.error(`Critical action ${actionName} failed - authentication required`)
      alert('Your session has expired. Please log in again to perform this action.')
      
      if (typeof window !== 'undefined') {
        localStorage.clear()
        window.location.href = '/login'
      }
      
      return null
    }
    
    return response
  }

  return { handleApiError, handleCriticalAction }
}

/**
 * Types for common admin API responses
 */
export interface PaginatedResponse<T> {
  items: T[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
    hasMore: boolean
  }
}

export interface StatusCountsResponse {
  total: number
  [key: string]: number
}