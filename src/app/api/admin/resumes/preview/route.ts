import { NextRequest, NextResponse } from 'next/server'
import { validateSession, isAdmin, getSessionFromRequest } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabase'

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

    // Get resume ID from query params
    const url = new URL(request.url)
    const resumeId = url.searchParams.get('resumeId')

    if (!resumeId) {
      return NextResponse.json({
        success: false,
        error: 'Resume ID is required'
      }, { status: 400 })
    }

    // Get resume data
    const { data: resumeData, error: resumeError } = await supabaseAdmin
      .from('user_resumes')
      .select('file_url, file_name')
      .eq('id', resumeId)
      .single()

    if (resumeError || !resumeData) {
      return NextResponse.json({
        success: false,
        error: 'Resume not found'
      }, { status: 404 })
    }

    try {
      // Extract file path from the public URL
      const urlParts = resumeData.file_url.split('/')
      const filePath = urlParts.slice(-3).join('/') // Gets "user_id/original/filename"

      // Create signed URL for secure preview (expires in 1 hour)
      const { data: signedUrlData, error: signedUrlError } = await supabaseAdmin.storage
        .from('resumes')
        .createSignedUrl(filePath, 3600) // 1 hour expiry

      if (signedUrlError) {
        console.error('Signed URL error:', signedUrlError)
        
        // If bucket doesn't exist, provide detailed instructions
        if (signedUrlError.message?.includes('Bucket not found')) {
          return NextResponse.json({
            success: false,
            error: 'Storage bucket "resumes" not found.',
            details: 'Please run: node scripts/setup-storage.js to create the required storage bucket.',
            instructions: [
              '1. Open terminal in your project directory',
              '2. Run: node scripts/setup-storage.js',
              '3. Configure storage policies in Supabase Dashboard',
              '4. Try previewing the resume again'
            ]
          }, { status: 500 })
        }
        
        return NextResponse.json({
          success: false,
          error: 'Failed to generate preview link',
          details: signedUrlError.message
        }, { status: 500 })
      }

      // Redirect to the signed URL for direct preview
      return NextResponse.redirect(signedUrlData.signedUrl)

    } catch (storageError) {
      console.error('Storage access error:', storageError)
      return NextResponse.json({
        success: false,
        error: 'Storage service unavailable. Please contact your administrator.'
      }, { status: 500 })
    }

  } catch (error) {
    console.error('Resume preview error:', error)
    return NextResponse.json({
      success: false,
      error: 'Internal server error'
    }, { status: 500 })
  }
}