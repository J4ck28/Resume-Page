import { NextRequest, NextResponse } from 'next/server'
import { validateSession, isAdmin, logAdminActivity } from '@/lib/auth'
import { getSessionFromRequest } from '@/lib/auth'

/**
 * Admin Authentication Check Endpoint
 * Validates if current user has admin access
 */
export async function GET(request: NextRequest) {
  try {
    // Get session token from cookies
    const sessionToken = getSessionFromRequest(request)
    
    if (!sessionToken) {
      return NextResponse.json({
        success: false,
        error: 'No session token provided',
        isAdmin: false
      }, { status: 401 })
    }

    // Validate the session
    const sessionResult = await validateSession(sessionToken)
    
    if (!sessionResult.valid || !sessionResult.user) {
      return NextResponse.json({
        success: false,
        error: 'Invalid session',
        isAdmin: false
      }, { status: 401 })
    }

    // Check if user is admin
    const userIsAdmin = isAdmin(sessionResult.user)
    
    if (!userIsAdmin) {
      // Log unauthorized admin access attempt
      await logAdminActivity(
        sessionResult.user.id,
        'unauthorized_admin_access_attempt',
        'admin_auth',
        undefined,
        { 
          url: request.url,
          method: 'GET',
          userRole: sessionResult.user.role
        },
        request
      )
      
      return NextResponse.json({
        success: false,
        error: 'Admin access denied',
        isAdmin: false
      }, { status: 403 })
    }

    // Log successful admin authentication
    await logAdminActivity(
      sessionResult.user.id,
      'admin_login_success',
      'admin_auth',
      undefined,
      { 
        url: request.url,
        permissions: sessionResult.user.adminPermissions?.length || 0
      },
      request
    )

    return NextResponse.json({
      success: true,
      isAdmin: true,
      user: {
        id: sessionResult.user.id,
        email: sessionResult.user.email,
        phone: sessionResult.user.phone,
        role: sessionResult.user.role,
        adminPermissions: sessionResult.user.adminPermissions
      }
    })

  } catch (error) {
    console.error('Admin auth check error:', error)
    return NextResponse.json({
      success: false,
      error: 'Internal server error',
      isAdmin: false
    }, { status: 500 })
  }
}

/**
 * Admin Logout Endpoint
 * Logs admin logout activity and calls regular logout
 */
export async function POST(request: NextRequest) {
  try {
    // Get session token from cookies
    const sessionToken = getSessionFromRequest(request)
    
    if (sessionToken) {
      // Validate the session to get user info
      const sessionResult = await validateSession(sessionToken)
      
      if (sessionResult.valid && sessionResult.user && isAdmin(sessionResult.user)) {
        // Log admin logout
        await logAdminActivity(
          sessionResult.user.id,
          'admin_logout',
          'admin_auth',
          undefined,
          { url: request.url },
          request
        )
      }
    }

    // Call regular logout endpoint
    const logoutResponse = await fetch(new URL('/api/auth/logout', request.url), {
      method: 'POST',
      headers: {
        'Cookie': request.headers.get('cookie') || ''
      }
    })

    const logoutResult = await logoutResponse.json()

    return NextResponse.json(logoutResult, { 
      status: logoutResponse.status 
    })

  } catch (error) {
    console.error('Admin logout error:', error)
    return NextResponse.json({
      success: false,
      error: 'Internal server error'
    }, { status: 500 })
  }
}