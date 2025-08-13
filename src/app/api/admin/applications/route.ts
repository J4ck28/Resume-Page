import { NextRequest, NextResponse } from 'next/server'
import { validateSession, isAdmin, logAdminActivity } from '@/lib/auth'
import { getSessionFromRequest } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabase'

/**
 * Get all job applications for admin with user and job details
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
    const status = url.searchParams.get('status') || ''

    // Calculate offset for pagination
    const offset = (page - 1) * limit

    // Build the query for applications with related data
    let query = supabaseAdmin
      .from('job_applications')
      .select(`
        id,
        user_id,
        job_id,
        status,
        cover_letter,
        custom_resume_url,
        applicant_first_name,
        applicant_last_name,
        applicant_phone,
        nationality,
        applicant_wechat_id,
        applied_at,
        updated_at,
        users!inner (
          id,
          email,
          phone,
          is_verified,
          user_profiles (
            major
          )
        ),
        jobs!inner (
          job_id,
          title_eng,
          title_zh,
          location_eng,
          location_zh,
          companies!inner (
            company_id,
            name
          )
        )
      `, { count: 'exact' })

    // Apply status filter if provided
    if (status && status !== 'all') {
      query = query.eq('status', status)
    }

    // Apply search filter if provided (search in applicant name only - joined table search is complex)
    if (search && search.trim()) {
      query = query.or(`applicant_first_name.ilike.%${search.trim()}%,applicant_last_name.ilike.%${search.trim()}%`)
    }

    // Apply pagination and ordering
    query = query
      .order('applied_at', { ascending: false })
      .range(offset, offset + limit - 1)

    const { data: applications, error, count } = await query

    if (error) {
      console.error('Error fetching applications:', error)
      console.error('Query parameters:', { page, limit, search, status })
      return NextResponse.json({
        success: false,
        error: 'Failed to fetch applications',
        details: error.message
      }, { status: 500 })
    }

    // Get status counts from all applications (not filtered by current page)
    const { data: allApplicationsForStats, error: statsError } = await supabaseAdmin
      .from('job_applications')
      .select('status')

    let statusCounts = {
      total: 0,
      pending: 0,
      reviewing: 0,
      interviewed: 0,
      accepted: 0,
      rejected: 0
    }

    if (!statsError && allApplicationsForStats) {
      statusCounts.total = allApplicationsForStats.length
      statusCounts.pending = allApplicationsForStats.filter(app => app.status === 'pending').length
      statusCounts.reviewing = allApplicationsForStats.filter(app => app.status === 'reviewing').length
      statusCounts.interviewed = allApplicationsForStats.filter(app => app.status === 'interviewed').length
      statusCounts.accepted = allApplicationsForStats.filter(app => app.status === 'accepted').length
      statusCounts.rejected = allApplicationsForStats.filter(app => app.status === 'rejected').length
    }

    // Get user IDs to fetch user resumes
    const userIds = applications?.map(app => app.user_id) || []
    let userResumes: Record<string, string> = {}

    // Fetch primary resumes for users who don't have custom resume URLs
    if (userIds.length > 0) {
      const { data: resumeData } = await supabaseAdmin
        .from('user_resumes')
        .select('user_id, file_url')
        .in('user_id', userIds)
        .eq('is_primary', true)

      // Create lookup map for primary resumes
      resumeData?.forEach(resume => {
        userResumes[resume.user_id] = resume.file_url
      })
    }

    // Format the response data
    const formattedApplications = applications?.map(app => ({
      id: app.id,
      userId: app.user_id,
      jobId: app.job_id,
      status: app.status,
      coverLetter: app.cover_letter,
      customResumeUrl: app.custom_resume_url,
      applicantFirstName: app.applicant_first_name,
      applicantLastName: app.applicant_last_name,
      applicantPhone: app.applicant_phone,
      applicantNationality: app.nationality,
      applicantWechatId: app.applicant_wechat_id,
      appliedAt: app.applied_at,
      updatedAt: app.updated_at,
      job: {
        jobId: app.jobs.job_id,
        titleEng: app.jobs.title_eng,
        titleZh: app.jobs.title_zh,
        company: app.jobs.companies.name,
        location: app.jobs.location_eng || app.jobs.location_zh
      },
      user: {
        id: app.users.id,
        email: app.users.email,
        phone: app.users.phone,
        isVerified: app.users.is_verified,
        primaryResumeUrl: userResumes[app.user_id] || null,
        major: app.users.user_profiles?.[0]?.major || null
      }
    })) || []

    // Log admin activity
    await logAdminActivity(
      sessionResult.user.id,
      'view_applications',
      'job_applications',
      undefined,
      { 
        search,
        status,
        page,
        limit,
        resultCount: formattedApplications.length
      },
      request
    )

    return NextResponse.json({
      success: true,
      data: {
        applications: formattedApplications,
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
    console.error('Admin applications fetch error:', error)
    return NextResponse.json({
      success: false,
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}