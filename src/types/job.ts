/**
 * CORE JOB SYSTEM TYPES
 * ====================
 * Core entities, database schemas, and job listing functionality
 */

/**
 * Company entity from database
 */
export interface Company {
  company_id: number
  name: string
  website: string
  logo_url?: string
  description?: string
  address?: string
  niche?: string
  benefits?: string[]
}

/**
 * Job attributes and metadata
 */
export interface JobAttributes {
  job_id: number
  hiring_manager?: string
  skill_tags?: string[]
  additional_info?: string
}

/**
 * Main Job interface - comprehensive job data structure
 * Contains both database fields and UI-specific fields for backward compatibility
 */
export interface Job {
  job_id: number
  title: string
  description?: string
  requirements?: string
  salary_min?: number
  salary_max?: number
  employment_type?: 'full-time' | 'part-time' | 'contract' | 'internship'
  recruit_type?: 'campus' | 'social'
  posted_date: Date
  location?: string
  work_mode?: ('remote' | 'onsite' | 'hybrid')[]
  company_id: number
  
  // Joined data from relations
  company?: Company
  attributes?: JobAttributes
  
  // Legacy fields for backward compatibility with existing UI
  id: string
  companyName: string
  companyLogo?: string
  type: 'full-time' | 'part-time' | 'contract' | 'internship'
  salary?: {
    min: number
    max: number
    currency: string
  }
  skills: string[]
  postedDate: Date
  applicationDeadline?: Date
  isRemote: boolean
  experienceLevel: 'entry' | 'mid' | 'senior' | 'lead'
  category: string
  benefits?: string[]
  applicationCount?: number
  isBookmarked?: boolean
}

/**
 * Database job record - matches actual database schema with multilingual support
 */
export interface DbJob {
  job_id: number
  
  // Actual database columns (multilingual fields)
  title_eng: string
  title_zh?: string
  description_eng?: string
  description_zh?: string
  requirements_eng?: string
  requirements_zh?: string
  location_eng?: string
  location_zh?: string
  
  // Shared fields (no translation needed)
  salary_min?: number
  salary_max?: number
  employment_type?: 'full-time' | 'part-time' | 'contract' | 'internship'
  recruit_type?: 'campus' | 'social'
  posted_date: string
  work_mode?: string[] // Database stores as text array
  company_id: number
  created_at: string
  updated_at: string
  status?: 'active' | 'inactive' | 'expired'
  expires_at?: string
  
  // Relations
  company?: Company
  attributes?: JobAttributes
}

/**
 * Utility function to transform database job record to UI job object
 * Handles mapping between database fields and UI-friendly fields
 */
export function transformDbJobToUiJob(dbJob: DbJob, lang: string = 'en'): Job {
  // Apply language-specific fallback
  const title = lang === 'zh' ? (dbJob.title_zh || dbJob.title_eng) : dbJob.title_eng
  const description = lang === 'zh' ? (dbJob.description_zh || dbJob.description_eng) : dbJob.description_eng
  const requirements = lang === 'zh' ? (dbJob.requirements_zh || dbJob.requirements_eng) : dbJob.requirements_eng
  const location = lang === 'zh' ? (dbJob.location_zh || dbJob.location_eng) : dbJob.location_eng

  return {
    // Database fields with language fallback
    job_id: dbJob.job_id,
    title,
    description,
    requirements,
    salary_min: dbJob.salary_min,
    salary_max: dbJob.salary_max,
    employment_type: dbJob.employment_type,
    recruit_type: dbJob.recruit_type,
    posted_date: new Date(dbJob.posted_date),
    location,
    work_mode: dbJob.work_mode as ('remote' | 'onsite' | 'hybrid')[],
    company_id: dbJob.company_id,
    company: dbJob.company,
    attributes: dbJob.attributes,
    
    // Legacy/UI fields
    id: dbJob.job_id.toString(),
    companyName: dbJob.company?.name || '',
    companyLogo: dbJob.company?.logo_url,
    type: dbJob.employment_type || 'full-time',
    salary: dbJob.salary_min && dbJob.salary_max ? {
      min: dbJob.salary_min,
      max: dbJob.salary_max,
      currency: 'RM'
    } : undefined,
    skills: dbJob.attributes?.skill_tags || [],
    postedDate: new Date(dbJob.posted_date),
    isRemote: dbJob.work_mode?.includes('remote') || false,
    experienceLevel: 'mid', // Default, could be derived from requirements
    category: dbJob.company?.niche || 'General',
    benefits: dbJob.company?.benefits,
    applicationCount: Math.floor(Math.random() * 100), // Mock for now
    isBookmarked: false // Mock for now
  }
}

/**
 * Job filtering options for search and listing
 */
export interface JobFilters {
  // Employment types matching database schema
  employmentTypes?: ('full-time' | 'part-time' | 'contract' | 'internship')[]
  
  // Salary filtering
  minSalary?: number
  salaryRange?: {
    min: number
    max: number
  }
  
  // Location and work mode preferences  
  location?: string
  workMode?: ('remote' | 'hybrid' | 'onsite')[]
  
  // Company and job characteristics
  category?: string // Maps to company niche
  skills?: string[]
  recruitType?: 'campus' | 'social'
  
  // Legacy fields for backward compatibility
  type?: ('full-time' | 'part-time' | 'contract' | 'internship')[]
  salaryMin?: number
  salaryMax?: number
  companyNiche?: string
}

export interface JobListingResponse {
  jobs: Job[]
  total: number
  page: number
  limit: number
  hasMore: boolean
  lang?: string
}