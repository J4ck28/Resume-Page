import { NextRequest, NextResponse } from 'next/server'
import { validateSession, isAdmin, logAdminActivity } from '@/lib/auth'
import { getSessionFromRequest } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabase'

/**
 * Get all jobs with company data for admin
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

    // Get query parameters for filtering and pagination
    const url = new URL(request.url)
    const page = parseInt(url.searchParams.get('page') || '1')
    const limit = parseInt(url.searchParams.get('limit') || '10')
    const search = url.searchParams.get('search') || ''
    const company = url.searchParams.get('company') || 'all'
    const employmentType = url.searchParams.get('employmentType') || 'all'

    // Calculate offset for pagination
    const offset = (page - 1) * limit

    // Build the query with company data
    let query = supabaseAdmin
      .from('jobs')
      .select(`
        job_id,
        title_eng,
        title_zh,
        description_eng,
        description_zh,
        requirements_eng,
        requirements_zh,
        location_eng,
        location_zh,
        salary_min,
        salary_max,
        employment_type,
        recruit_type,
        posted_date,
        created_at,
        updated_at,
        status,
        expires_at,
        work_mode,
        company_id,
        companies!inner (
          company_id,
          name,
          logo_url,
          website,
          description,
          address,
          niche
        )
      `, { count: 'exact' })

    // Apply search filter if provided
    if (search) {
      // Sanitize search term to prevent SQL injection and special character issues
      const sanitizedSearch = search.replace(/[%_]/g, '\\$&').trim()
      
      if (sanitizedSearch.length > 0) {
        query = query.or(`title_eng.ilike.%${sanitizedSearch}%,title_zh.ilike.%${sanitizedSearch}%,description_eng.ilike.%${sanitizedSearch}%,description_zh.ilike.%${sanitizedSearch}%,location_eng.ilike.%${sanitizedSearch}%,location_zh.ilike.%${sanitizedSearch}%`)
      }
    }

    // Apply company filter
    if (company !== 'all') {
      query = query.eq('company_id', parseInt(company))
    }

    // Apply employment type filter
    if (employmentType !== 'all') {
      query = query.eq('employment_type', employmentType)
    }

    // Apply pagination and ordering
    query = query
      .order('posted_date', { ascending: false })
      .range(offset, offset + limit - 1)

    const { data: jobs, error, count } = await query

    if (error) {
      console.error('Error fetching jobs:', error)
      console.error('Query parameters:', { search, company, employmentType, page, limit })
      return NextResponse.json({
        success: false,
        error: 'Failed to fetch jobs',
        details: error.message,
        debugInfo: {
          search,
          company,
          employmentType,
          page,
          limit
        }
      }, { status: 500 })
    }

    // Get application counts for each job
    const jobIds = jobs?.map(j => j.job_id) || []
    let applicationCounts: Record<string, number> = {}

    if (jobIds.length > 0) {
      const { data: applicationData } = await supabaseAdmin
        .from('job_applications')
        .select('job_id')
        .in('job_id', jobIds)

      // Count applications per job
      applicationData?.forEach(app => {
        applicationCounts[app.job_id] = (applicationCounts[app.job_id] || 0) + 1
      })
    }

    // Get status counts for all jobs (regardless of current filters/pagination)
    const { data: statusCountsData } = await supabaseAdmin
      .from('jobs')
      .select('status')

    const statusCounts = {
      total: statusCountsData?.length || 0,
      active: statusCountsData?.filter(j => j.status === 'active').length || 0,
      inactive: statusCountsData?.filter(j => j.status === 'inactive').length || 0,
      expired: statusCountsData?.filter(j => j.status === 'expired').length || 0
    }

    // Format the response data
    const formattedJobs = jobs?.map(job => ({
      id: job.job_id,
      title: job.title_eng,
      titleZh: job.title_zh,
      description: job.description_eng,
      descriptionZh: job.description_zh,
      requirements: job.requirements_eng,
      requirementsZh: job.requirements_zh,
      location: job.location_eng,
      locationZh: job.location_zh,
      salaryMin: job.salary_min,
      salaryMax: job.salary_max,
      employmentType: job.employment_type,
      recruitType: job.recruit_type,
      workMode: job.work_mode,
      status: job.status,
      postedDate: job.posted_date,
      expiresAt: job.expires_at,
      createdAt: job.created_at,
      updatedAt: job.updated_at,
      company: {
        id: (job.companies as any).company_id,
        name: (job.companies as any).name,
        logo: (job.companies as any).logo_url,
        website: (job.companies as any).website,
        description: (job.companies as any).description,
        location: (job.companies as any).address,
        industry: (job.companies as any).niche
      },
      applicationCount: applicationCounts[job.job_id] || 0
    })) || []

    // Log admin activity
    await logAdminActivity(
      sessionResult.user.id,
      'view_jobs',
      'jobs',
      undefined,
      { 
        search,
        company,
        employmentType,
        page,
        limit,
        resultCount: formattedJobs.length
      },
      request
    )

    return NextResponse.json({
      success: true,
      data: {
        jobs: formattedJobs,
        pagination: {
          page,
          limit,
          total: count || 0,
          totalPages: Math.ceil((count || 0) / limit),
          hasMore: (count || 0) > page * limit
        },
        statusCounts
      }
    })

  } catch (error) {
    console.error('Admin jobs fetch error:', error)
    return NextResponse.json({
      success: false,
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}

/**
 * Admin actions on jobs (delete, update status, etc.)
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

    const { jobId } = await request.json()

    if (!jobId) {
      return NextResponse.json({
        success: false,
        error: 'Job ID is required'
      }, { status: 400 })
    }

    // Get job info before deletion for logging
    const { data: job } = await supabaseAdmin
      .from('jobs')
      .select('job_id, title_eng, company_id')
      .eq('job_id', jobId)
      .single()

    // Delete the job (this will cascade delete applications due to foreign key constraint)
    const { error } = await supabaseAdmin
      .from('jobs')
      .delete()
      .eq('job_id', jobId)

    if (error) {
      console.error('Error deleting job:', error)
      return NextResponse.json({
        success: false,
        error: 'Failed to delete job'
      }, { status: 500 })
    }

    // Log admin activity
    await logAdminActivity(
      sessionResult.user.id,
      'delete_job',
      'jobs',
      jobId.toString(),
      { 
        jobTitle: job?.title_eng,
        companyId: job?.company_id
      },
      request
    )

    return NextResponse.json({
      success: true,
      message: 'Job deleted successfully'
    })

  } catch (error) {
    console.error('Admin job deletion error:', error)
    return NextResponse.json({
      success: false,
      error: 'Internal server error'
    }, { status: 500 })
  }
}

/**
 * Create a new job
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

    const jobData = await request.json()

    // Validate required fields
    if (!jobData.title_eng || !jobData.company_id) {
      return NextResponse.json({
        success: false,
        error: 'Title (English) and Company are required'
      }, { status: 400 })
    }

    // Prepare job data with defaults
    const newJob = {
      title_eng: jobData.title_eng,
      title_zh: jobData.title_zh || null,
      description_eng: jobData.description_eng || null,
      description_zh: jobData.description_zh || null,
      requirements_eng: jobData.requirements_eng || null,
      requirements_zh: jobData.requirements_zh || null,
      location_eng: jobData.location_eng || null,
      location_zh: jobData.location_zh || null,
      salary_min: jobData.salary_min ? parseInt(jobData.salary_min) : null,
      salary_max: jobData.salary_max ? parseInt(jobData.salary_max) : null,
      employment_type: jobData.employment_type || null,
      recruit_type: jobData.recruit_type || 'social',
      work_mode: jobData.work_mode || ['onsite'],
      company_id: parseInt(jobData.company_id),
      status: jobData.status || 'active',
      expires_at: jobData.expires_at || null,
      posted_date: new Date().toISOString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }

    // Insert the new job
    const { data: createdJob, error } = await supabaseAdmin
      .from('jobs')
      .insert(newJob)
      .select()
      .single()

    if (error) {
      console.error('Error creating job:', error)
      return NextResponse.json({
        success: false,
        error: 'Failed to create job',
        details: error.message
      }, { status: 500 })
    }

    // Log admin activity
    await logAdminActivity(
      sessionResult.user.id,
      'create_job',
      'jobs',
      createdJob.job_id.toString(),
      { 
        jobTitle: createdJob.title_eng,
        companyId: createdJob.company_id
      },
      request
    )

    return NextResponse.json({
      success: true,
      message: 'Job created successfully',
      data: createdJob
    })

  } catch (error) {
    console.error('Admin job creation error:', error)
    return NextResponse.json({
      success: false,
      error: 'Internal server error'
    }, { status: 500 })
  }
}

/**
 * Update job status or other properties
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

    const { jobId, updates } = await request.json()

    if (!jobId) {
      return NextResponse.json({
        success: false,
        error: 'Job ID is required'
      }, { status: 400 })
    }

    // Update the job
    const { data: updatedJob, error } = await supabaseAdmin
      .from('jobs')
      .update({
        ...updates,
        updated_at: new Date().toISOString()
      })
      .eq('job_id', jobId)
      .select()
      .single()

    if (error) {
      console.error('Error updating job:', error)
      return NextResponse.json({
        success: false,
        error: 'Failed to update job'
      }, { status: 500 })
    }

    // Log admin activity
    await logAdminActivity(
      sessionResult.user.id,
      'update_job',
      'jobs',
      jobId.toString(),
      { 
        updates,
        jobTitle: updatedJob?.title_eng
      },
      request
    )

    return NextResponse.json({
      success: true,
      message: 'Job updated successfully',
      data: updatedJob
    })

  } catch (error) {
    console.error('Admin job update error:', error)
    return NextResponse.json({
      success: false,
      error: 'Internal server error'
    }, { status: 500 })
  }
}