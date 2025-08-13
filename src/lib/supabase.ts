import { createClient } from '@supabase/supabase-js'
import { Company, Job, JobAttributes } from '@/types/job'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

// Client for frontend operations
export const supabase = createClient(supabaseUrl, supabaseKey)

// Admin client for server-side operations with elevated permissions
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
})

// Database types for OTP blacklist
export interface OtpBlacklist {
  id: number
  blacklisted_at: string
  expires_at: string
  contact_value: string
  contact_type: 'email' | 'phone'
  reason: string
}

// Database types for OTP codes table (matching actual schema)
export interface OtpCode {
  id: string // UUID
  user_id: string // UUID
  code: string // The OTP code
  type: 'email' | 'phone' // Type of verification
  expires_at: string
  attempts: number
  is_used: boolean
  created_at: string
  resend_count: number
  contact_value?: string
  contact_type?: string
}

// Job Database utilities
export class JobDatabase {
  
  // Get jobs with company and attributes
  static async getJobs(options: {
    page?: number
    limit?: number
    search?: string
    location?: string
    employmentTypes?: string[]
    workMode?: string[]
    recruitType?: string
    salaryMin?: number
    salaryMax?: number
    skills?: string[]
    companyNiche?: string
    lang?: string
  } = {}) {
    const {
      page = 1,
      limit = 10,
      search,
      location,
      employmentTypes,
      workMode,
      recruitType,
      salaryMin,
      salaryMax,
      skills,
      companyNiche,
      lang = 'en' // Default to English if no language specified
    } = options
    
    let query = supabase
      .from('jobs')
      .select(`
        job_id,
        title_eng, title_zh,
        description_eng, description_zh,
        requirements_eng, requirements_zh,
        location_eng, location_zh,
        salary_min, salary_max,
        employment_type, recruit_type,
        posted_date, work_mode,
        company_id, created_at, updated_at,
        status, expires_at,
        company:companies(*),
        attributes:job_attributes(*)
      `, { count: 'exact' })
      .order('posted_date', { ascending: false })
    
    // Apply filters
    if (search) {
      // Search in language-specific fields with English fallback
      const searchFields = lang === 'zh'
        ? `title_zh.ilike.%${search}%,title_eng.ilike.%${search}%,description_zh.ilike.%${search}%,description_eng.ilike.%${search}%,requirements_zh.ilike.%${search}%,requirements_eng.ilike.%${search}%`
        : `title_eng.ilike.%${search}%,description_eng.ilike.%${search}%,requirements_eng.ilike.%${search}%`
      query = query.or(searchFields)
    }
    
    if (location) {
      // Search in location fields based on language with fallback
      if (lang === 'zh') {
        query = query.or(`location_zh.ilike.%${location}%,location_eng.ilike.%${location}%`)
      } else {
        query = query.ilike('location_eng', `%${location}%`)
      }
    }
    
    if (employmentTypes && employmentTypes.length > 0) {
      query = query.in('employment_type', employmentTypes)
    }
    
    if (workMode && workMode.length > 0) {
      // Use overlap operator to find jobs whose work_mode array overlaps with the filter
      query = query.overlaps('work_mode', workMode)
    }
    
    if (recruitType) {
      query = query.eq('recruit_type', recruitType)
    }
    
    if (salaryMin !== undefined) {
      // Job's max salary should be >= filter's min (job pays at least the minimum we want)
      query = query.gte('salary_max', salaryMin)
    }
    
    if (companyNiche) {
      query = query.eq('company.niche', companyNiche)
    }
    
    // Apply pagination
    const from = (page - 1) * limit
    const to = from + limit - 1
    query = query.range(from, to)
    
    const { data, error, count } = await query
    
    if (error) throw error
    
    return {
      jobs: data || [],
      total: count || 0,
      page,
      limit,
      hasMore: (count || 0) > page * limit,
      lang // Return lang for frontend transformation
    }
  }
  
  // Get job by ID with company and attributes
  static async getJob(jobId: number, lang: string = 'en') {
    const { data, error } = await supabase
      .from('jobs')
      .select(`
        job_id,
        title_eng, title_zh,
        description_eng, description_zh,
        requirements_eng, requirements_zh,
        location_eng, location_zh,
        salary_min, salary_max,
        employment_type, recruit_type,
        posted_date, work_mode,
        company_id, created_at, updated_at,
        status, expires_at,
        company:companies(*),
        attributes:job_attributes(*)
      `)
      .eq('job_id', jobId)
      .single()
    
    if (error) throw error
    return { ...data, lang } // Return lang for transformation
  }
  
  // Get all companies
  static async getCompanies() {
    const { data, error } = await supabase
      .from('companies')
      .select('*')
      .order('name')
    
    if (error) throw error
    return data as Company[]
  }
  
  // Create job
  static async createJob(job: Omit<Job, 'job_id' | 'posted_date'>, attributes?: Omit<JobAttributes, 'job_id'>) {
    const { data: jobData, error: jobError } = await supabaseAdmin
      .from('jobs')
      .insert([{
        title_eng: job.title,
        title_zh: null, // Will be set later if provided
        description_eng: job.description,
        description_zh: null,
        requirements_eng: job.requirements,
        requirements_zh: null,
        location_eng: job.location,
        location_zh: null,
        salary_min: job.salary_min,
        salary_max: job.salary_max,
        employment_type: job.employment_type,
        recruit_type: job.recruit_type,
        company_id: job.company_id
      }])
      .select()
      .single()
    
    if (jobError) throw jobError
    
    // If attributes provided, create them
    if (attributes) {
      const { error: attrError } = await supabaseAdmin
        .from('job_attributes')
        .insert([{
          job_id: jobData.job_id,
          hiring_manager: attributes.hiring_manager,
          skill_tags: attributes.skill_tags,
          additional_info: attributes.additional_info
        }])
      
      if (attrError) throw attrError
    }
    
    return jobData
  }
  
  // Update job
  static async updateJob(jobId: number, updates: Partial<Job>, attributeUpdates?: Partial<JobAttributes>) {
    // Transform updates to use multilingual field names
    const dbUpdates: any = {}
    
    // Map single-language fields to multilingual fields
    if (updates.title !== undefined) {
      dbUpdates.title_eng = updates.title
    }
    if (updates.description !== undefined) {
      dbUpdates.description_eng = updates.description
    }
    if (updates.requirements !== undefined) {
      dbUpdates.requirements_eng = updates.requirements
    }
    if (updates.location !== undefined) {
      dbUpdates.location_eng = updates.location
    }
    
    // Keep other fields as-is
    if (updates.salary_min !== undefined) dbUpdates.salary_min = updates.salary_min
    if (updates.salary_max !== undefined) dbUpdates.salary_max = updates.salary_max
    if (updates.employment_type !== undefined) dbUpdates.employment_type = updates.employment_type
    if (updates.recruit_type !== undefined) dbUpdates.recruit_type = updates.recruit_type
    if (updates.work_mode !== undefined) dbUpdates.work_mode = updates.work_mode

    const { data: jobData, error: jobError } = await supabaseAdmin
      .from('jobs')
      .update(dbUpdates)
      .eq('job_id', jobId)
      .select()
      .single()
    
    if (jobError) throw jobError
    
    // Update attributes if provided
    if (attributeUpdates) {
      const { error: attrError } = await supabaseAdmin
        .from('job_attributes')
        .upsert([{
          job_id: jobId,
          ...attributeUpdates
        }])
      
      if (attrError) throw attrError
    }
    
    return jobData
  }
  
  // Delete job
  static async deleteJob(jobId: number) {
    // Delete attributes first (foreign key constraint)
    await supabaseAdmin
      .from('job_attributes')
      .delete()
      .eq('job_id', jobId)
    
    const { error } = await supabaseAdmin
      .from('jobs')
      .delete()
      .eq('job_id', jobId)
    
    if (error) throw error
  }
}