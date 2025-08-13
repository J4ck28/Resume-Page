import { NextRequest, NextResponse } from 'next/server'
import { validateSession, isAdmin, getSessionFromRequest, logAdminActivity } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabase'

const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5MB
const ALLOWED_TYPES = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']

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

    // Parse form data
    const formData = await request.formData()
    const file = formData.get('file') as File
    const userId = formData.get('userId') as string
    const originalFileName = formData.get('originalFileName') as string

    // Validate inputs
    if (!file) {
      return NextResponse.json({
        success: false,
        error: 'No file provided'
      }, { status: 400 })
    }

    if (!userId || !userId.trim()) {
      return NextResponse.json({
        success: false,
        error: 'User ID is required'
      }, { status: 400 })
    }

    if (!originalFileName || !originalFileName.trim()) {
      return NextResponse.json({
        success: false,
        error: 'Original filename is required'
      }, { status: 400 })
    }

    // Validate UUID format (basic check)
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-5][0-9a-f]{3}-[089ab][0-9a-f]{3}-[0-9a-f]{12}$/i
    if (!uuidRegex.test(userId.trim())) {
      return NextResponse.json({
        success: false,
        error: 'Invalid User ID format. Please provide a valid UUID.'
      }, { status: 400 })
    }

    // Validate user exists
    const { data: targetUser, error: userError } = await supabaseAdmin
      .from('users')
      .select('id')
      .eq('id', userId.trim())
      .single()

    if (userError || !targetUser) {
      return NextResponse.json({
        success: false,
        error: `User with ID ${userId.trim()} not found`
      }, { status: 404 })
    }

    // Validate file type
    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json({
        success: false,
        error: 'Invalid file type. Only PDF and DOC/DOCX files are allowed.'
      }, { status: 400 })
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({
        success: false,
        error: 'File too large. Maximum size is 5MB.'
      }, { status: 400 })
    }

    // Generate file path with proper structure
    const fileExtension = file.name.split('.').pop()?.toLowerCase()
    const timestamp = Date.now()
    const fileName = `resume_${timestamp}.${fileExtension}`
    const filePath = `${userId.trim()}/original/${fileName}` // This is the key structure!

    console.log(`📁 Manual upload - File path: ${filePath}`)

    // Upload to Supabase Storage
    const fileBuffer = await file.arrayBuffer()
    const { data: uploadData, error: uploadError } = await supabaseAdmin.storage
      .from('resumes')
      .upload(filePath, fileBuffer, {
        contentType: file.type,
        upsert: true
      })

    if (uploadError) {
      console.error('Manual upload storage error:', uploadError)
      return NextResponse.json({
        success: false,
        error: 'Failed to upload file to storage',
        details: uploadError.message
      }, { status: 500 })
    }

    // Get public URL
    const { data: { publicUrl } } = supabaseAdmin.storage
      .from('resumes')
      .getPublicUrl(filePath)

    console.log(`🔗 Manual upload - Public URL: ${publicUrl}`)

    // Check for existing primary resume and remove it
    const { data: existingResume } = await supabaseAdmin
      .from('user_resumes')
      .select('id, file_url')
      .eq('user_id', userId.trim())
      .eq('is_primary', true)
      .single()

    if (existingResume) {
      console.log(`🔄 Replacing existing primary resume for user ${userId.trim()}`)
      
      // Delete old file from storage
      try {
        const oldFilePath = existingResume.file_url.split('/').slice(-3).join('/')
        await supabaseAdmin.storage
          .from('resumes')
          .remove([oldFilePath])
      } catch (error) {
        console.warn('Could not delete old resume file:', error)
      }

      // Delete old database record
      await supabaseAdmin
        .from('user_resumes')
        .delete()
        .eq('id', existingResume.id)
    }

    // Insert new resume record
    const { data: resumeData, error: dbError } = await supabaseAdmin
      .from('user_resumes')
      .insert({
        user_id: userId.trim(),
        file_url: publicUrl,
        file_name: originalFileName.trim(),
        file_size: file.size,
        file_type: fileExtension,
        is_primary: true,
        uploaded_at: new Date().toISOString()
      })
      .select('id')
      .single()

    if (dbError) {
      console.error('Manual upload database error:', dbError)
      
      // Clean up uploaded file if DB insert fails
      await supabaseAdmin.storage
        .from('resumes')
        .remove([filePath])

      return NextResponse.json({
        success: false,
        error: 'Failed to save resume data',
        details: dbError.message
      }, { status: 500 })
    }

    // Log admin activity
    await logAdminActivity(
      sessionResult.user.id,
      'resume_manual_upload',
      `Manually uploaded resume "${originalFileName.trim()}" for user ${userId.trim()}`
    )

    console.log(`✅ Manual upload successful - Resume ID: ${resumeData.id}`)

    return NextResponse.json({
      success: true,
      data: {
        resumeId: resumeData.id,
        fileName: originalFileName.trim(),
        fileSize: file.size,
        fileUrl: publicUrl,
        userId: userId.trim()
      },
      message: `Resume uploaded successfully for user ${userId.trim()}`
    })

  } catch (error) {
    console.error('Manual resume upload error:', error)
    return NextResponse.json({
      success: false,
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}