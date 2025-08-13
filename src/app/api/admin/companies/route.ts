import { NextRequest, NextResponse } from 'next/server'
import { validateSession, isAdmin } from '@/lib/auth'
import { getSessionFromRequest } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabase'

/**
 * Get companies with pagination and filtering for admin management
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
    if (!isAdmin(sessionResult.user)) {
      return NextResponse.json({
        success: false,
        error: 'Admin access required'
      }, { status: 403 })
    }

    // Parse query parameters
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const search = searchParams.get('search') || ''
    const niche = searchParams.get('niche') || ''

    // For simple company list (used in job creation)
    const simple = searchParams.get('simple') === 'true'
    
    if (simple) {
      const { data: companies, error } = await supabaseAdmin
        .from('companies')
        .select('company_id, name, logo_url, website, niche')
        .order('name')

      if (error) {
        console.error('Error fetching companies:', error)
        return NextResponse.json({
          success: false,
          error: 'Failed to fetch companies',
          details: error.message
        }, { status: 500 })
      }

      return NextResponse.json({
        success: true,
        data: companies
      })
    }

    // Build query for company management with pagination
    let query = supabaseAdmin
      .from('companies')
      .select('*', { count: 'exact' })

    // Apply search filter
    if (search) {
      query = query.or(`name.ilike.%${search}%,website.ilike.%${search}%,niche.ilike.%${search}%,description.ilike.%${search}%`)
    }

    // Apply niche filter
    if (niche && niche !== 'all') {
      query = query.eq('niche', niche)
    }

    // Apply pagination
    const offset = (page - 1) * limit
    query = query
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)

    const { data: companies, error, count } = await query

    if (error) {
      console.error('Error fetching companies:', error)
      return NextResponse.json({
        success: false,
        error: 'Failed to fetch companies',
        details: error.message
      }, { status: 500 })
    }

    // Get comprehensive stats for all companies (regardless of current filters/pagination)
    const { data: allCompaniesStats } = await supabaseAdmin
      .from('companies')
      .select('niche, website, address, benefits')

    const companyCounts = {
      total: allCompaniesStats?.length || 0,
      withWebsites: allCompaniesStats?.filter(c => c.website).length || 0,
      withAddresses: allCompaniesStats?.filter(c => c.address).length || 0,
      withBenefits: allCompaniesStats?.filter(c => c.benefits).length || 0
    }

    // Also get niche counts
    let nicheCounts = { total: companyCounts.total }
    if (allCompaniesStats) {
      const countByNiche = allCompaniesStats.reduce((acc, company) => {
        if (company.niche) {
          acc[company.niche] = (acc[company.niche] || 0) + 1
        }
        return acc
      }, {} as Record<string, number>)
      nicheCounts = { ...nicheCounts, ...countByNiche }
    }

    const totalPages = Math.ceil((count || 0) / limit)
    const hasMore = page < totalPages

    return NextResponse.json({
      success: true,
      data: {
        companies: companies || [],
        pagination: {
          page,
          limit,
          total: count || 0,
          totalPages,
          hasMore
        },
        nicheCounts,
        companyCounts
      }
    })

  } catch (error) {
    console.error('Admin companies fetch error:', error)
    return NextResponse.json({
      success: false,
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}

/**
 * Create a new company
 */
export async function POST(request: NextRequest) {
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

    const body = await request.json()
    const { name, website, description, address, niche, benefits, logo_url } = body

    // Validate required fields
    if (!name || !website) {
      return NextResponse.json({
        success: false,
        error: 'Name and website are required'
      }, { status: 400 })
    }

    // Create the company
    const { data: company, error } = await supabaseAdmin
      .from('companies')
      .insert({
        name,
        website,
        description,
        address,
        niche,
        benefits,
        logo_url
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating company:', error)
      return NextResponse.json({
        success: false,
        error: 'Failed to create company',
        details: error.message
      }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      data: company
    }, { status: 201 })

  } catch (error) {
    console.error('Admin company create error:', error)
    return NextResponse.json({
      success: false,
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}

/**
 * Update a company
 */
export async function PATCH(request: NextRequest) {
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

    const body = await request.json()
    const { companyId, updates } = body

    if (!companyId) {
      return NextResponse.json({
        success: false,
        error: 'Company ID is required'
      }, { status: 400 })
    }

    // Update the company
    const { data: company, error } = await supabaseAdmin
      .from('companies')
      .update({
        ...updates,
        updated_at: new Date().toISOString()
      })
      .eq('company_id', companyId)
      .select()
      .single()

    if (error) {
      console.error('Error updating company:', error)
      return NextResponse.json({
        success: false,
        error: 'Failed to update company',
        details: error.message
      }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      data: company
    })

  } catch (error) {
    console.error('Admin company update error:', error)
    return NextResponse.json({
      success: false,
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}

/**
 * Delete a company
 */
export async function DELETE(request: NextRequest) {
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

    const body = await request.json()
    const { companyId } = body

    if (!companyId) {
      return NextResponse.json({
        success: false,
        error: 'Company ID is required'
      }, { status: 400 })
    }

    // Check if company has associated jobs
    const { data: jobs, error: jobsError } = await supabaseAdmin
      .from('jobs')
      .select('job_id')
      .eq('company_id', companyId)
      .limit(1)

    if (jobsError) {
      console.error('Error checking company jobs:', jobsError)
      return NextResponse.json({
        success: false,
        error: 'Failed to check company dependencies'
      }, { status: 500 })
    }

    if (jobs && jobs.length > 0) {
      return NextResponse.json({
        success: false,
        error: 'Cannot delete company with associated jobs. Please delete or reassign jobs first.'
      }, { status: 400 })
    }

    // Delete the company
    const { error } = await supabaseAdmin
      .from('companies')
      .delete()
      .eq('company_id', companyId)

    if (error) {
      console.error('Error deleting company:', error)
      return NextResponse.json({
        success: false,
        error: 'Failed to delete company',
        details: error.message
      }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      message: 'Company deleted successfully'
    })

  } catch (error) {
    console.error('Admin company delete error:', error)
    return NextResponse.json({
      success: false,
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}