import { NextRequest, NextResponse } from 'next/server'
import { validateSession, isAdmin } from '@/lib/auth'
import { getSessionFromRequest } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabase'

/**
 * Get a single company by ID for admin editing
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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
    if (!isAdmin(sessionResult.user)) {
      return NextResponse.json({
        success: false,
        error: 'Admin access required'
      }, { status: 403 })
    }

    const { id } = await params
    const companyId = parseInt(id)

    if (!companyId || isNaN(companyId)) {
      return NextResponse.json({
        success: false,
        error: 'Invalid company ID'
      }, { status: 400 })
    }

    // Get the company
    const { data: company, error } = await supabaseAdmin
      .from('companies')
      .select('*')
      .eq('company_id', companyId)
      .single()

    if (error) {
      console.error('Error fetching company:', error)
      return NextResponse.json({
        success: false,
        error: 'Failed to fetch company',
        details: error.message
      }, { status: 500 })
    }

    if (!company) {
      return NextResponse.json({
        success: false,
        error: 'Company not found'
      }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      data: company
    })

  } catch (error) {
    console.error('Admin company fetch error:', error)
    return NextResponse.json({
      success: false,
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}