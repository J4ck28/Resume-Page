import { NextRequest, NextResponse } from 'next/server'
import { validateSession, getSessionFromRequest } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabase'
import { ApiResponse, OnboardingCompletionResponse } from '@/types'
import { z } from 'zod'

// Validation schema for onboarding completion
const OnboardingCompletionSchema = z.object({
  completed: z.boolean()
})

/**
 * PUT /api/user/onboarding - Complete user onboarding
 */
export async function PUT(request: NextRequest) {
  try {
    // Validate session
    const sessionToken = getSessionFromRequest(request)
    if (!sessionToken) {
      const response: ApiResponse = {
        success: false,
        error: 'No session token provided'
      }
      return NextResponse.json(response, { status: 401 })
    }

    const validationResult = await validateSession(sessionToken)
    if (!validationResult.valid || !validationResult.user) {
      const response: ApiResponse = {
        success: false,
        error: 'Invalid session'
      }
      return NextResponse.json(response, { status: 401 })
    }

    const userId = validationResult.user.id

    // Parse and validate request body
    const body = await request.json()
    const validationResult2 = OnboardingCompletionSchema.safeParse(body)

    if (!validationResult2.success) {
      const response: ApiResponse = {
        success: false,
        error: 'Invalid request data',
        details: validationResult2.error.flatten()
      }
      return NextResponse.json(response, { status: 400 })
    }

    const { completed } = validationResult2.data

    // Update user's onboarding status
    const { data: updatedUser, error: updateError } = await supabaseAdmin
      .from('users')
      .update({
        onboarding_completed: completed,
        updated_at: new Date().toISOString()
      })
      .eq('id', userId)
      .select()
      .single()

    if (updateError) {
      console.error('Database error updating onboarding status:', updateError)
      const response: ApiResponse = {
        success: false,
        error: 'Failed to update onboarding status'
      }
      return NextResponse.json(response, { status: 500 })
    }

    // Format the updated user data
    const user = {
      id: updatedUser.id,
      email: updatedUser.email,
      phone: updatedUser.phone,
      isVerified: updatedUser.is_verified,
      isAuthenticated: true,
      needsOnboarding: !updatedUser.onboarding_completed,
      onboardingCompleted: updatedUser.onboarding_completed,
      createdAt: updatedUser.created_at,
      lastLogin: updatedUser.last_login
    }

    const response: ApiResponse<OnboardingCompletionResponse> = {
      success: true,
      data: {
        success: true,
        user
      }
    }

    return NextResponse.json(response, { status: 200 })

  } catch (error) {
    console.error('Error in onboarding completion API:', error)
    const response: ApiResponse = {
      success: false,
      error: 'Internal server error'
    }
    return NextResponse.json(response, { status: 500 })
  }
}

/**
 * GET /api/user/onboarding - Get user onboarding status
 */
export async function GET(request: NextRequest) {
  try {
    // Validate session
    const sessionToken = getSessionFromRequest(request)
    if (!sessionToken) {
      const response: ApiResponse = {
        success: false,
        error: 'No session token provided'
      }
      return NextResponse.json(response, { status: 401 })
    }

    const validationResult = await validateSession(sessionToken)
    if (!validationResult.valid || !validationResult.user) {
      const response: ApiResponse = {
        success: false,
        error: 'Invalid session'
      }
      return NextResponse.json(response, { status: 401 })
    }

    const response: ApiResponse<{ onboardingCompleted: boolean; needsOnboarding: boolean }> = {
      success: true,
      data: {
        onboardingCompleted: validationResult.user.onboardingCompleted,
        needsOnboarding: validationResult.user.needsOnboarding
      }
    }

    return NextResponse.json(response, { status: 200 })

  } catch (error) {
    console.error('Error in onboarding status GET API:', error)
    const response: ApiResponse = {
      success: false,
      error: 'Internal server error'
    }
    return NextResponse.json(response, { status: 500 })
  }
}