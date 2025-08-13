/**
 * Job Application Formatting Utilities
 * ====================================
 * 
 * Reusable functions for formatting database results into JobApplication objects.
 * Eliminates code duplication across API routes and ensures consistent formatting.
 */

import { JobApplication, ApplicationStatus } from '@/types/job-application'

/**
 * Raw application data structure from Supabase queries
 * Handles variations in job data field names across different routes
 */
export interface RawApplicationData {
  // Core application fields
  id: string
  user_id: string
  job_id: number
  status: string
  cover_letter: string
  custom_resume_url: string | null
  applied_at: string
  updated_at: string
  
  // Personal info fields (snapshot at time of application)
  applicant_first_name: string
  applicant_last_name: string
  applicant_phone: string
  nationality: string | null
  applicant_wechat_id: string | null
  applicant_current_city: string | null
  
  // Job data (optional, when joined with jobs table)
  jobs?: {
    // Both routes now use job_id consistently
    job_id: number
    title_eng: string
    title_zh?: string
    location_eng: string
    location_zh?: string
    employment_type: string
    companies?: {
      name: string
      logo_url?: string
    } | null
  } | null
}

/**
 * Formats raw application data from Supabase into standardized JobApplication interface
 * 
 * @param data Raw application data from database query
 * @param lang Language preference for job data ('en' or 'zh')
 * @returns Formatted JobApplication object
 */
export function formatJobApplication(data: RawApplicationData, lang: string = 'en'): JobApplication {
  return {
    // Core application fields
    id: data.id,
    userId: data.user_id,
    jobId: data.job_id,
    status: data.status as ApplicationStatus,
    coverLetter: data.cover_letter,
    customResumeUrl: data.custom_resume_url,
    appliedAt: data.applied_at,
    updatedAt: data.updated_at,
    
    // Personal info fields (required)
    applicantFirstName: data.applicant_first_name,
    applicantLastName: data.applicant_last_name,
    applicantPhone: data.applicant_phone,
    nationality: data.nationality,
    applicantWechatId: data.applicant_wechat_id,
    applicantCurrentCity: data.applicant_current_city,
    
    // Job data (optional, when available)
    job: data.jobs ? {
      // Both query formats now use job_id consistently
      jobId: data.jobs.job_id,
      title: lang === 'zh' ? (data.jobs.title_zh || data.jobs.title_eng) : data.jobs.title_eng,
      location: lang === 'zh' ? (data.jobs.location_zh || data.jobs.location_eng) : data.jobs.location_eng,
      employmentType: data.jobs.employment_type,
      company: {
        name: data.jobs.companies?.name || 'Unknown Company',
        logoUrl: data.jobs.companies?.logo_url
      }
    } : undefined
  }
}

/**
 * Formats an array of raw application data into JobApplication array
 * 
 * @param data Array of raw application data from database query
 * @param lang Language preference for job data ('en' or 'zh')
 * @returns Array of formatted JobApplication objects
 */
export function formatJobApplications(data: RawApplicationData[], lang: string = 'en'): JobApplication[] {
  return data.map(item => formatJobApplication(item, lang))
}

/**
 * Standard SELECT query fields for job applications
 * Use this to ensure consistent database queries across all routes
 */
export const APPLICATION_SELECT_FIELDS = `
  id,
  user_id,
  job_id,
  status,
  cover_letter,
  custom_resume_url,
  applied_at,
  updated_at,
  applicant_first_name,
  applicant_last_name,
  applicant_phone,
  nationality,
  applicant_wechat_id,
  applicant_current_city,
  jobs!job_id (
    job_id,
    title_eng,
    title_zh,
    location_eng,
    location_zh,
    employment_type,
    companies!company_id (
      name,
      logo_url
    )
  )
`

/**
 * Alternative SELECT query for routes that use jobs.job_id instead of jobs.id
 * Used in applications/[id]/route.ts
 */
export const APPLICATION_SELECT_FIELDS_ALT = `
  id,
  user_id,
  job_id,
  status,
  cover_letter,
  custom_resume_url,
  applied_at,
  updated_at,
  applicant_first_name,
  applicant_last_name,
  applicant_phone,
  nationality,
  applicant_wechat_id,
  applicant_current_city,
  jobs!job_id (
    job_id,
    title_eng,
    title_zh,
    location_eng,
    location_zh,
    employment_type,
    companies!company_id (
      name,
      logo_url
    )
  )
`

/**
 * Validates that all required personal info fields are present
 * Useful for debugging and testing
 * 
 * @param application JobApplication object to validate
 * @returns Object with validation results
 */
export function validatePersonalInfoFields(application: JobApplication) {
  const requiredFields = ['applicantFirstName', 'applicantLastName', 'applicantPhone'] as const
  const optionalFields = ['nationality', 'applicantWechatId'] as const
  
  const missing: string[] = []
  const present: string[] = []
  const optional: { field: string; hasValue: boolean }[] = []
  
  // Check required fields
  requiredFields.forEach(field => {
    if (application[field]) {
      present.push(field)
    } else {
      missing.push(field)
    }
  })
  
  // Check optional fields
  optionalFields.forEach(field => {
    optional.push({
      field,
      hasValue: Boolean(application[field])
    })
  })
  
  return {
    isValid: missing.length === 0,
    requiredFields: {
      present,
      missing
    },
    optionalFields: optional
  }
}