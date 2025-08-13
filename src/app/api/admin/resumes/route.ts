import { NextRequest, NextResponse } from 'next/server'
import { validateSession, isAdmin, logAdminActivity } from '@/lib/auth'
import { getSessionFromRequest } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabase'

/**
 * Get all resumes with user profile data for admin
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
    const sort = url.searchParams.get('sort') || 'desc'

    // Calculate offset for pagination
    const offset = (page - 1) * limit

    // First, get resumes with user data
    let query = supabaseAdmin
      .from('user_resumes')
      .select(`
        id,
        user_id,
        file_name,
        file_url,
        file_size,
        file_type,
        is_primary,
        uploaded_at,
        created_at,
        updated_at,
        users!inner (
          id,
          email,
          phone,
          is_verified,
          role,
          created_at
        )
      `, { count: 'exact' })

    let resumes: any[] = []
    let count = 0

    if (search && search.trim()) {
      // When searching, we need a more complex approach to search across user profiles
      // First, get all user IDs that match search criteria in profiles
      const { data: matchingProfiles } = await supabaseAdmin
        .from('user_profiles')
        .select('user_id')
        .or(`first_name.ilike.%${search.trim()}%,last_name.ilike.%${search.trim()}%,major.ilike.%${search.trim()}%,highest_degree.ilike.%${search.trim()}%`)

      const matchingUserIds = matchingProfiles?.map(p => p.user_id) || []

      // Also search for matching users by email
      const { data: matchingUsers } = await supabaseAdmin
        .from('users')
        .select('id')
        .ilike('email', `%${search.trim()}%`)

      const matchingUserIdsByEmail = matchingUsers?.map(u => u.id) || []

      // Combine all matching user IDs
      const allMatchingUserIds = [...new Set([...matchingUserIds, ...matchingUserIdsByEmail])]

      // Now build the main query
      if (allMatchingUserIds.length > 0) {
        // Search in both file names and matching user IDs
        query = query.or(`file_name.ilike.%${search.trim()}%,user_id.in.(${allMatchingUserIds.join(',')})`)
      } else {
        // Only search file names if no profile matches
        query = query.or(`file_name.ilike.%${search.trim()}%`)
      }
    }

    // Apply pagination
    query = query
      .order('uploaded_at', { ascending: sort === 'asc' })
      .range(offset, offset + limit - 1)

    const { data: resumesData, error, count: totalCount } = await query

    if (error) {
      console.error('Error fetching resumes:', error)
      return NextResponse.json({
        success: false,
        error: 'Failed to fetch resumes',
        details: error.message
      }, { status: 500 })
    }

    resumes = resumesData || []
    count = totalCount || 0

    // Get user IDs to fetch profiles separately
    const userIds = resumes.map(r => r.user_id) || []
    let userProfiles: Record<string, any> = {}
    let applicationCounts: Record<string, number> = {}

    // Fetch user profiles separately
    if (userIds.length > 0) {
      const { data: profilesData } = await supabaseAdmin
        .from('user_profiles')
        .select('user_id, first_name, last_name, avatar_url, title, location, major, highest_degree')
        .in('user_id', userIds)

      // Create lookup map for profiles
      profilesData?.forEach(profile => {
        userProfiles[profile.user_id] = profile
      })

      // Get application counts
      const { data: applicationData } = await supabaseAdmin
        .from('job_applications')
        .select('user_id')
        .in('user_id', userIds)

      // Count applications per user
      applicationData?.forEach(app => {
        applicationCounts[app.user_id] = (applicationCounts[app.user_id] || 0) + 1
      })
    }

    // Format the response data
    const formattedResumes = resumes?.map(resume => {
      const profile = userProfiles[resume.user_id]
      return {
        id: resume.id,
        user: {
          id: resume.users.id,
          name: profile?.first_name && profile?.last_name
            ? `${profile.first_name} ${profile.last_name}`
            : resume.users.email?.split('@')[0] || resume.users.phone || 'Unknown User',
          email: resume.users.email,
          phone: resume.users.phone,
          avatar: profile?.avatar_url,
          title: profile?.title,
          location: profile?.location,
          major: profile?.major,
          highest_degree: profile?.highest_degree,
          isVerified: resume.users.is_verified,
          role: resume.users.role,
          joinedAt: resume.users.created_at
        },
        fileName: resume.file_name,
        fileUrl: resume.file_url,
        fileSize: resume.file_size,
        fileType: resume.file_type,
        isPrimary: resume.is_primary,
        uploadedAt: resume.uploaded_at,
        applicationCount: applicationCounts[resume.user_id] || 0
      }
    }) || []

    // Get consistent total counts (independent of current filters/pagination)
    const { data: allResumes } = await supabaseAdmin
      .from('user_resumes')
      .select(`
        id,
        user_id,
        is_primary,
        users!inner (
          id,
          is_verified
        )
      `)

    // Get today's date in YYYY-MM-DD format (UTC)
    const today = new Date().toISOString().split('T')[0]
    
    // Get resumes uploaded today
    const { data: todayResumes } = await supabaseAdmin
      .from('user_resumes')
      .select('id')
      .gte('uploaded_at', `${today}T00:00:00.000Z`)
      .lt('uploaded_at', `${today}T23:59:59.999Z`)

    const resumeCounts = {
      total: allResumes?.length || 0,
      primaryResumes: allResumes?.filter(r => r.is_primary).length || 0,
      uploadedToday: todayResumes?.length || 0,
      verifiedUsers: allResumes?.filter(r => (r.users as any).is_verified).length || 0
    }

    // Log admin activity
    await logAdminActivity(
      sessionResult.user.id,
      'view_resumes',
      'resumes',
      undefined,
      { 
        search,
        page,
        limit,
        resultCount: formattedResumes.length
      },
      request
    )

    return NextResponse.json({
      success: true,
      data: {
        resumes: formattedResumes,
        pagination: {
          page,
          limit,
          total: count || 0,
          totalPages: Math.ceil((count || 0) / limit),
          hasMore: (count || 0) > page * limit
        },
        resumeCounts
      }
    })

  } catch (error) {
    console.error('Admin resumes fetch error:', error)
    return NextResponse.json({
      success: false,
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}

/**
 * Admin actions on resumes (delete, update status, etc.)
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

    const { resumeId } = await request.json()

    if (!resumeId) {
      return NextResponse.json({
        success: false,
        error: 'Resume ID is required'
      }, { status: 400 })
    }

    // Get resume info before deletion for logging
    const { data: resume } = await supabaseAdmin
      .from('user_resumes')
      .select('user_id, file_name')
      .eq('id', resumeId)
      .single()

    // Delete the resume
    const { error } = await supabaseAdmin
      .from('user_resumes')
      .delete()
      .eq('id', resumeId)

    if (error) {
      console.error('Error deleting resume:', error)
      return NextResponse.json({
        success: false,
        error: 'Failed to delete resume'
      }, { status: 500 })
    }

    // Log admin activity
    await logAdminActivity(
      sessionResult.user.id,
      'delete_resume',
      'resumes',
      resumeId,
      { 
        userId: resume?.user_id,
        fileName: resume?.file_name
      },
      request
    )

    return NextResponse.json({
      success: true,
      message: 'Resume deleted successfully'
    })

  } catch (error) {
    console.error('Admin resume deletion error:', error)
    return NextResponse.json({
      success: false,
      error: 'Internal server error'
    }, { status: 500 })
  }
}