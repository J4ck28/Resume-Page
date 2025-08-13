import { NextRequest, NextResponse } from 'next/server'
import { validateSession, isAdmin, logAdminActivity } from '@/lib/auth'
import { getSessionFromRequest } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabase'

/**
 * Update application status by admin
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

    const { applicationId, status } = await request.json()

    if (!applicationId || !status) {
      return NextResponse.json({
        success: false,
        error: 'Application ID and status are required'
      }, { status: 400 })
    }

    // Validate status value
    const validStatuses = ['pending', 'reviewing', 'interviewed', 'accepted', 'rejected']
    if (!validStatuses.includes(status)) {
      return NextResponse.json({
        success: false,
        error: 'Invalid status value'
      }, { status: 400 })
    }

    // Get application info before update for logging
    const { data: application } = await supabaseAdmin
      .from('job_applications')
      .select(`
        id,
        user_id,
        job_id,
        status,
        applicant_first_name,
        applicant_last_name,
        jobs!inner (
          title_eng,
          title_zh,
          companies!inner (
            name
          )
        )
      `)
      .eq('id', applicationId)
      .single()

    if (!application) {
      return NextResponse.json({
        success: false,
        error: 'Application not found'
      }, { status: 404 })
    }

    // Update the application status
    const { error: updateError } = await supabaseAdmin
      .from('job_applications')
      .update({ 
        status: status,
        updated_at: new Date().toISOString()
      })
      .eq('id', applicationId)

    if (updateError) {
      console.error('Error updating application status:', updateError)
      return NextResponse.json({
        success: false,
        error: 'Failed to update application status'
      }, { status: 500 })
    }

    // Log admin activity
    await logAdminActivity(
      sessionResult.user.id,
      'update_application_status',
      'job_applications',
      applicationId,
      { 
        previousStatus: application.status,
        newStatus: status,
        applicantName: `${application.applicant_first_name} ${application.applicant_last_name}`,
        jobTitle: application.jobs.title_eng || application.jobs.title_zh,
        company: application.jobs.companies.name,
        userId: application.user_id,
        jobId: application.job_id
      },
      request
    )

    return NextResponse.json({
      success: true,
      message: 'Application status updated successfully',
      data: {
        applicationId,
        newStatus: status,
        previousStatus: application.status
      }
    })

  } catch (error) {
    console.error('Admin application status update error:', error)
    return NextResponse.json({
      success: false,
      error: 'Internal server error'
    }, { status: 500 })
  }
}