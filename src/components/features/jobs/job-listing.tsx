'use client'

import { useMemo, useCallback } from "react"
import { JobFilters, JobListingResponse } from "@/types/job"
import { JobCard } from "./job-card"
import { JobFiltersPanel } from "./job-filters"
import { JobCardSkeleton } from "./job-card-skeleton"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { JobPagination } from "@/components/ui/pagination"
import { Loader2, X } from "lucide-react"
import { cn } from "@/lib/utils"

interface JobListingProps {
  lang: string
  jobsData: JobListingResponse | null
  loading: boolean
  error: string | null
  filters: JobFilters
  sortBy: string
  showFilters: boolean
  setShowFilters: (show: boolean) => void
  dictionary: any
  totalJobs: number
  currentPage: number
  setCurrentPage: (page: number) => void
}

export function JobListing({ 
  lang,
  jobsData,
  loading,
  error,
  filters,
  sortBy,
  showFilters,
  setShowFilters,
  dictionary,
  totalJobs,
  currentPage,
  setCurrentPage
}: JobListingProps) {
  const jobsPerPage = 6

  // Get jobs and pagination info from API response - memoized
  const { jobs, totalPages, hasMore } = useMemo(() => ({
    jobs: jobsData?.jobs || [],
    totalPages: jobsData ? Math.ceil(jobsData.total / jobsPerPage) : 0,
    hasMore: jobsData?.hasMore || false
  }), [jobsData, jobsPerPage])

  // Client-side filtering for category (not yet implemented in API)
  const filteredJobs = useMemo(() => {
    let filtered = jobs
    
    // Category filter (client-side for now)
    if (filters.category) {
      filtered = filtered.filter(job => job.category === filters.category)
    }
    
    // Additional client-side sorting if needed
    if (sortBy && sortBy !== 'recent') {
      filtered = [...filtered].sort((a, b) => {
        switch (sortBy) {
          case 'salary-high':
            return (b.salary?.max || 0) - (a.salary?.max || 0)
          case 'salary-low':
            return (a.salary?.min || 0) - (b.salary?.min || 0)
          case 'company':
            return a.companyName.localeCompare(b.companyName)
          case 'relevant':
          default:
            return 0
        }
      })
    }
    
    return filtered
  }, [jobs, filters.category, sortBy])

  const handleJobClick = useCallback((jobId: string) => {
    // Navigate to job detail page
    window.location.href = `/${lang}/jobs/${jobId}`
  }, [lang])


  // Show skeleton loading on initial load
  if (loading && !jobsData) {
    return (
      <div className="space-y-3 sm:space-y-4">
        <JobCardSkeleton count={6} />
      </div>
    )
  }

  // Main content area
  return (
      <div className="flex relative ">
        {/* Desktop Filters Sidebar - Hidden on mobile */}
        <div 
          className={cn(
            "hidden lg:block transition-all duration-300 ease-in-out overflow-hidden shrink-0",
            showFilters 
              ? "w-80 opacity-100 mr-8" 
              : "w-0 opacity-0 mr-0"
          )}
        >
          <div className="w-80 sticky top-4 self-start">
            <JobFiltersPanel 
              filters={filters}
              onFiltersChange={() => {}}
              onClearFilters={() => {}}
              onClose={() => setShowFilters(false)}
            />
          </div>
        </div>

        {/* Mobile Filters Overlay */}
        {showFilters && (
          <div className="lg:hidden fixed inset-0 z-50 bg-black/50" onClick={() => setShowFilters(false)}>
            <div 
              className="absolute left-0 top-20 h-full w-full max-w-sm bg-white dark:bg-gray-950 shadow-xl overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-4 lg:p-6">
                <div className="flex items-center justify-between mb-4 lg:mb-8">
                  <h2 className="text-lg lg:text-2xl font-bold">{dictionary?.jobs?.filterPanel?.title || 'Filter Jobs'}</h2>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowFilters(false)}
                    className="h-10 w-10 lg:h-12 lg:w-12 p-0 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full"
                  >
                    <X className="w-5 h-5 lg:w-6 lg:h-6" />
                  </Button>
                </div>
                <JobFiltersPanel 
                  filters={filters}
                  onFiltersChange={() => {}}
                  onClearFilters={() => {}}
                  onClose={() => setShowFilters(false)}
                />
              </div>
            </div>
          </div>
        )}

        {/* Main Content - Dynamic width based on filter panel */}
        <div 
          className={cn(
            "transition-all duration-300 ease-in-out flex-1 overflow-y-auto",
            showFilters ? "flex-1" : "w-full"
          )}
        >
          {/* Loading indicator for subsequent loads */}
          {loading && jobsData && (
            <div className="flex items-center justify-center py-4">
              <Loader2 className="w-6 h-6 animate-spin text-emerald-600" />
              <span className="ml-2 text-sm text-gray-600">{dictionary?.jobs?.search?.loading || 'Loading jobs...'}</span>
            </div>
          )}
          
          {/* Job Cards */}
          <div className="space-y-3 sm:space-y-4">
            {error ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <p className="text-red-500 mb-4">{error}</p>
                  <Button onClick={() => window.location.reload()} variant="outline">
                    {dictionary?.jobs?.search?.tryAgain || 'Try Again'}
                  </Button>
                </CardContent>
              </Card>
            ) : filteredJobs.length === 0 && !loading ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <p className="text-gray-500 dark:text-gray-400 mb-4">
                    {dictionary?.jobs?.search?.noResults || 'No jobs found matching your criteria'}
                  </p>
                  <Button onClick={() => {}} variant="outline">
                    {dictionary?.jobs?.clearFilters || 'Clear Filters'}
                  </Button>
                </CardContent>
              </Card>
            ) : (
              filteredJobs.map((job, index) => (
                <JobCard
                  key={job.id}
                  job={job}
                  animationDelay={index % 4}
                  lang={lang}
                />
              ))
            )}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <JobPagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          )}
        </div>
      </div>
    )
}