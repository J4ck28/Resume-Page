import { NextRequest, NextResponse } from 'next/server'
import { validateSession, isAdmin, getSessionFromRequest, logAdminActivity } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabase'

/**
 * Duplicate a job with minor modifications for the admin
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

    const { jobId } = await request.json()

    if (!jobId || isNaN(parseInt(jobId))) {
      return NextResponse.json({
        success: false,
        error: 'Valid job ID is required'
      }, { status: 400 })
    }

    // Get the original job data
    const { data: originalJob, error: fetchError } = await supabaseAdmin
      .from('jobs')
      .select(`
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
        work_mode,
        company_id,
        expires_at
      `)
      .eq('job_id', jobId)
      .single()

    if (fetchError || !originalJob) {
      return NextResponse.json({
        success: false,
        error: 'Original job not found'
      }, { status: 404 })
    }

    // Create the duplicated job with modified title
    const duplicatedJobData = {
      ...originalJob,
      title_eng: `${originalJob.title_eng} - Copy`,
      title_zh: originalJob.title_zh ? `${originalJob.title_zh} - 副本` : null,
      status: 'inactive', // Set duplicated jobs as inactive by default
      posted_date: new Date().toISOString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      expires_at: originalJob.expires_at ? new Date(new Date().getTime() + 30 * 24 * 60 * 60 * 1000).toISOString() : null // 30 days from now if original had expiry
    }

    // Insert the duplicated job
    const { data: newJob, error: insertError } = await supabaseAdmin
      .from('jobs')
      .insert(duplicatedJobData)
      .select('job_id, title_eng, title_zh')
      .single()

    if (insertError) {
      console.error('Error duplicating job:', insertError)
      return NextResponse.json({
        success: false,
        error: 'Failed to duplicate job',
        details: insertError.message
      }, { status: 500 })
    }

    // Log admin activity
    await logAdminActivity(
      sessionResult.user.id, 
      'job_duplicate', 
      `Duplicated job "${originalJob.title_eng}" (ID: ${jobId}) to new job (ID: ${newJob.job_id})`
    )

    return NextResponse.json({
      success: true,
      data: {
        originalJobId: jobId,
        newJob: {
          id: newJob.job_id,
          title: newJob.title_eng,
          titleZh: newJob.title_zh
        }
      },
      message: `Job duplicated successfully. New job ID: ${newJob.job_id}`
    })

  } catch (error) {
    console.error('Error in duplicate job API:', error)
    return NextResponse.json({
      success: false,
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}