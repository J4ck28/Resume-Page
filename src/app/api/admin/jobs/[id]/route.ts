import { NextRequest, NextResponse } from 'next/server'
import { validateSession, isAdmin, getSessionFromRequest } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabase'

/**
 * Get a single job for editing
 */
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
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

    const jobId = parseInt(params.id)

    if (isNaN(jobId)) {
      return NextResponse.json({
        success: false,
        error: 'Invalid job ID'
      }, { status: 400 })
    }

    // Get the job with company data
    const { data: job, error } = await supabaseAdmin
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
      `)
      .eq('job_id', jobId)
      .single()

    if (error) {
      console.error('Error fetching job:', error)
      return NextResponse.json({
        success: false,
        error: 'Job not found',
        details: error.message
      }, { status: 404 })
    }

    // Format the response data
    const formattedJob = {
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
      }
    }

    return NextResponse.json({
      success: true,
      data: formattedJob
    })

  } catch (error) {
    console.error('Admin job fetch error:', error)
    return NextResponse.json({
      success: false,
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}