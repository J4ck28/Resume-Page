import { NextRequest, NextResponse } from 'next/server'
import { validateSession } from '@/lib/auth'
import { getSessionFromRequest } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabase'

/**
 * Get admin permissions for current user
 */
export async function GET(request: NextRequest) {
  try {
    // Get session token from cookies
    const sessionToken = getSessionFromRequest(request)
    
    if (!sessionToken) {
      return NextResponse.json({
        success: false,
        error: 'No session token provided'
      }, { status: 401 })
    }

    // Validate the session
    const sessionResult = await validateSession(sessionToken)
    
    if (!sessionResult.valid || !sessionResult.user) {
      return NextResponse.json({
        success: false,
        error: 'Invalid session'
      }, { status: 401 })
    }

    // Check if user is admin
    if (sessionResult.user.role !== 'admin') {
      return NextResponse.json({
        success: false,
        error: 'Admin access required'
      }, { status: 403 })
    }

    // Fetch admin permissions
    try {
      const { data: permissions, error } = await supabaseAdmin
        .from('admin_permissions')
        .select('permission')
        .eq('user_id', sessionResult.user.id)
      
      if (error) {
        console.error('Error fetching admin permissions:', error)
        return NextResponse.json({
          success: true,
          permissions: [] // Return empty permissions on error but don't fail
        })
      }

      return NextResponse.json({
        success: true,
        permissions: permissions?.map(p => p.permission) || []
      })

    } catch (dbError) {
      console.error('Database error fetching permissions:', dbError)
      return NextResponse.json({
        success: true,
        permissions: [] // Return empty permissions on DB error
      })
    }

  } catch (error) {
    console.error('Admin permissions error:', error)
    return NextResponse.json({
      success: false,
      error: 'Internal server error'
    }, { status: 500 })
  }
}