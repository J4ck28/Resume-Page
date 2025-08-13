'use client'

import { useState, useEffect, useMemo, startTransition, useReducer, useCallback, useRef } from "react"
import { JobListing } from "./job-listing"
import { JobListingHeader } from "./job-listing-header"
import { Job, JobFilters, transformDbJobToUiJob, JobListingResponse } from "@/types/job"
import { useHeaderVisibility } from "@/hooks/useHeaderVisibility"
import { getDictionaryAsync } from "@/lib/dictionary"

interface JobListingContainerProps {
  lang: string
  title: string
  subtitle: string
  isMobileMenuOpen?: boolean
  onToggleMobileMenu?: () => void
}

// API function to fetch jobs
async function fetchJobs(options: {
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
}): Promise<JobListingResponse> {
  const params = new URLSearchParams()
  
  Object.entries(options).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      if (Array.isArray(value)) {
        params.append(key, value.join(','))
      } else {
        params.append(key, value.toString())
      }
    }
  })
  
  
  const response = await fetch(`/api/jobs?${params.toString()}`)
  
  if (!response.ok) {
    throw new Error('Failed to fetch jobs')
  }
  
  const data = await response.json()
  
  // Transform database jobs to UI jobs
  const transformedJobs = data.jobs.map((job: any) => transformDbJobToUiJob(job, data.lang || options.lang))
  
  return {
    ...data,
    jobs: transformedJobs
  }
}

// State management with useReducer to prevent multiple re-renders
interface JobListingState {
  jobsData: JobListingResponse | null
  loading: boolean
  error: string | null
  currentPage: number
  dictionary: any
}

type JobListingAction = 
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_JOBS_DATA'; payload: JobListingResponse }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_CURRENT_PAGE'; payload: number }
  | { type: 'SET_DICTIONARY'; payload: any }
  | { type: 'RESET_PAGE' }

const initialState: JobListingState = {
  jobsData: null,
  loading: true,
  error: null,
  currentPage: 1,
  dictionary: null
}

function jobListingReducer(state: JobListingState, action: JobListingAction): JobListingState {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload }
    case 'SET_JOBS_DATA':
      return { ...state, jobsData: action.payload, loading: false, error: null }
    case 'SET_ERROR':
      return { ...state, error: action.payload, loading: false }
    case 'SET_CURRENT_PAGE':
      return { ...state, currentPage: action.payload }
    case 'SET_DICTIONARY':
      return { ...state, dictionary: action.payload }
    case 'RESET_PAGE':
      return { ...state, currentPage: 1 }
    default:
      return state
  }
}

// Custom hook for debouncing values to prevent excessive API calls
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value)

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value)
    }, delay)

    return () => {
      clearTimeout(handler)
    }
  }, [value, delay])

  return debouncedValue
}

export function JobListingContainer({ lang, title, subtitle, isMobileMenuOpen, onToggleMobileMenu}: JobListingContainerProps) {
  // State management using reducer
  const [state, dispatch] = useReducer(jobListingReducer, initialState)
  const { jobsData, loading, error, currentPage, dictionary } = state
  const jobsPerPage = 6
  
  // UI state
  const [filters, setFilters] = useState<JobFilters>({})
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState('recent')
  const [showFilters, setShowFilters] = useState(false)

  // Debounce search query and filters to prevent excessive API calls
  const debouncedSearchQuery = useDebounce(searchQuery, 300)
  const debouncedFilters = useDebounce(filters, 300)

  const { headerRef, getStickyContainerClasses } = useHeaderVisibility({
    dependencies: [true], // Always ready since we're tracking the fixed header
    throttleMs: 100
  })

  // Load dictionary - memoized to prevent unnecessary re-renders
  const loadDictionary = useCallback(async () => {
    const dict = await getDictionaryAsync(lang)
    dispatch({ type: 'SET_DICTIONARY', payload: dict })
  }, [lang])

  useEffect(() => {
    loadDictionary()
  }, [loadDictionary])

  // Create sort options with translations - optimized dependencies
  const sortOptions = useMemo(() => {
    if (!dictionary?.jobs?.sorting) return []
    return [
      { value: 'recent', label: dictionary.jobs.sorting.recent },
      { value: 'relevant', label: dictionary.jobs.sorting.relevant },
      { value: 'salary-high', label: dictionary.jobs.sorting.salaryHigh },
      { value: 'salary-low', label: dictionary.jobs.sorting.salaryLow },
      { value: 'company', label: dictionary.jobs.sorting.company }
    ]
  }, [dictionary?.jobs?.sorting])

  // Load jobs from API - memoized to prevent unnecessary re-renders
  const loadJobs = useCallback(async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true })
      dispatch({ type: 'SET_ERROR', payload: null })
      
      // Convert UI filters to API parameters
      const employmentTypes = debouncedFilters.type && debouncedFilters.type.length > 0 ? debouncedFilters.type : undefined
      const workMode = debouncedFilters.workMode && debouncedFilters.workMode.length > 0 ? debouncedFilters.workMode : undefined
      const location = debouncedFilters.location
      const recruitType = debouncedFilters.recruitType
      const salaryMin = debouncedFilters.salaryRange?.min
      const salaryMax = debouncedFilters.salaryRange?.max
      
      // Map category to company niche (since category is derived from company.niche)
      const companyNiche = debouncedFilters.category
      
      
      const response = await fetchJobs({
        page: currentPage,
        limit: jobsPerPage,
        search: debouncedSearchQuery || undefined,
        location,
        employmentTypes,
        workMode,
        recruitType,
        salaryMin,
        salaryMax,
        companyNiche,
        lang
      })
      
      dispatch({ type: 'SET_JOBS_DATA', payload: response })
    } catch (err) {
      console.error('Failed to load jobs:', err)
      dispatch({ type: 'SET_ERROR', payload: 'Failed to load jobs. Please try again.' })
    }
  }, [currentPage, debouncedSearchQuery, debouncedFilters, jobsPerPage, lang])

  useEffect(() => {
    loadJobs()
  }, [loadJobs])

  // Reset page when filters change - but not on initial load
  const isInitialMount = useRef(true)
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false
      return
    }
    dispatch({ type: 'RESET_PAGE' })
  }, [filters, sortBy, searchQuery])

  // Count active filters - memoized with proper dependencies
  const activeFilterCount = useMemo(() => {
    let count = 0
    if (searchQuery) count++
    if (filters.type && filters.type.length > 0) count++
    if (filters.workMode && filters.workMode.length > 0) count++
    if (filters.location) count++
    if (filters.category) count++
    if (filters.recruitType) count++
    // Only count salary range if it's been modified from defaults
    if (filters.salaryRange && (filters.salaryRange.min > 0 || filters.salaryRange.max < 200000)) count++
    return count
  }, [
    searchQuery,
    filters.type,
    filters.workMode,
    filters.location,
    filters.category,
    filters.recruitType,
    filters.salaryRange?.min,
    filters.salaryRange?.max
  ])

  const clearFilters = useCallback(() => {
    startTransition(() => {
      setFilters({})
      setSearchQuery('')
      dispatch({ type: 'SET_CURRENT_PAGE', payload: 1 })
    })
  }, [])

  // Get total jobs count
  const totalJobs = jobsData?.total || 0

  return (
    <>
      {/* Header reference for intersection observer */}
      <div ref={headerRef} className="h-0 w-full absolute top-0" />
      
      {/* Fixed Header with search and filters */}
      <JobListingHeader 
        title={title}
        totalJobs={totalJobs}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        filters={filters}
        setFilters={setFilters}
        sortBy={sortBy}
        setSortBy={setSortBy}
        showFilters={showFilters}
        setShowFilters={setShowFilters}
        activeFilterCount={activeFilterCount}
        clearFilters={clearFilters}
        sortOptions={sortOptions}
        dictionary={dictionary}
        isMobileMenuOpen={isMobileMenuOpen}
        onToggleMobileMenu={onToggleMobileMenu}
      />
      
      {/* Spacer for fixed header */}
      <div className="h-28 sm:h-32 lg:h-36"></div>
      
      {/* Main Content */}
      <div className="container max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-8">
        <JobListing 
          lang={lang}
          jobsData={jobsData}
          loading={loading}
          error={error}
          filters={filters}
          sortBy={sortBy}
          showFilters={showFilters}
          setShowFilters={setShowFilters}
          dictionary={dictionary}
          totalJobs={totalJobs}
          currentPage={currentPage}
          setCurrentPage={(page) => dispatch({ type: 'SET_CURRENT_PAGE', payload: page })}
        />
      </div>
    </>
  )
}