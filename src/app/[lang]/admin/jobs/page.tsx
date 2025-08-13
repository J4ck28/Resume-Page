'use client'

import { useState, useEffect } from 'react'
import { Plus, Search, Filter, Edit, Trash2, AlertCircle, Building2, ExternalLink, Copy } from 'lucide-react'
import Link from 'next/link'
import { adminApi, useAdminApiError } from '@/lib/admin-api'
import { SecureConfirmDialog } from '@/components/admin/SecureConfirmDialog'

interface Job {
  id: number
  title: string
  titleZh?: string
  description?: string
  descriptionZh?: string
  requirements?: string
  requirementsZh?: string
  location: string
  locationZh?: string
  salaryMin?: number
  salaryMax?: number
  employmentType?: string
  recruitType?: string
  workMode?: string[]
  status: 'active' | 'inactive' | 'expired'
  postedDate: string
  expiresAt?: string
  createdAt: string
  updatedAt: string
  company: {
    id: number
    name: string
    logo?: string
    location?: string
    industry?: string
    size?: string
    website?: string
  }
  applicationCount: number
}

interface JobsResponse {
  success: boolean
  data?: {
    jobs: Job[]
    pagination: {
      page: number
      limit: number
      total: number
      totalPages: number
      hasMore: boolean
    }
    statusCounts: {
      total: number
      active: number
      inactive: number
      expired: number
    }
  }
  error?: string
  debugInfo?: any
}

export default function JobManagementPage() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { handleApiError, handleCriticalAction } = useAdminApiError()
  const [searchTerm, setSearchTerm] = useState('')
  const [companyFilter, setCompanyFilter] = useState('all')
  const [employmentTypeFilter, setEmploymentTypeFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 0,
    hasMore: false
  })
  const [statusCounts, setStatusCounts] = useState({
    total: 0,
    active: 0,
    inactive: 0,
    expired: 0
  })
  const [companies, setCompanies] = useState<{id: number, name: string}[]>([])
  const [deleteDialog, setDeleteDialog] = useState<{
    isOpen: boolean
    jobId: number | null
    jobTitle: string
    applicationCount: number
  }>({
    isOpen: false,
    jobId: null,
    jobTitle: '',
    applicationCount: 0
  })

  const fetchCompanies = async () => {
    const response = await adminApi.get('/api/admin/companies?simple=true')
    
    const apiError = handleApiError(response, 'Failed to fetch companies')
    if (apiError) {
      console.error('Error fetching companies:', apiError)
      return
    }

    if (response.success && response.data) {
      setCompanies(response.data.map((company: any) => ({
        id: company.company_id,
        name: company.name
      })))
    }
  }

  const fetchJobs = async () => {
    setLoading(true)
    setError(null)

    const params = new URLSearchParams({
      page: page.toString(),
      limit: '10',
      ...(searchTerm && { search: searchTerm }),
      ...(companyFilter !== 'all' && { company: companyFilter }),
      ...(employmentTypeFilter !== 'all' && { employmentType: employmentTypeFilter })
    })

    const response = await adminApi.get(`/api/admin/jobs?${params}`)
    
    const apiError = handleApiError(response, 'Failed to fetch jobs')
    if (apiError) {
      setError(apiError)
      setLoading(false)
      return
    }

    if (response.success && response.data) {
      setJobs(response.data.jobs)
      setPagination({
        total: response.data.pagination.total,
        totalPages: response.data.pagination.totalPages,
        hasMore: response.data.pagination.hasMore
      })
      setStatusCounts(response.data.statusCounts)
    }
    
    setLoading(false)
  }

  useEffect(() => {
    fetchCompanies()
  }, [])

  useEffect(() => {
    fetchJobs()
  }, [page, companyFilter, employmentTypeFilter])

  // Debounced search effect
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (page !== 1) {
        setPage(1) // Reset to first page when searching
      } else {
        fetchJobs()
      }
    }, 500) // 500ms delay

    return () => clearTimeout(timeoutId)
  }, [searchTerm])

  const initiateDeleteJob = (job: Job) => {
    setDeleteDialog({
      isOpen: true,
      jobId: job.id,
      jobTitle: job.title,
      applicationCount: job.applicationCount
    })
  }

  const handleDeleteJob = async () => {
    if (!deleteDialog.jobId) return

    const response = await handleCriticalAction(
      `delete job "${deleteDialog.jobTitle}"`,
      () => adminApi.delete('/api/admin/jobs', { 
        body: JSON.stringify({ jobId: deleteDialog.jobId }) 
      })
    )

    if (response?.success) {
      console.log(`Successfully deleted job: ${deleteDialog.jobTitle}`)
      fetchJobs() // Refresh the list
    }
  }

  const handleDuplicateJob = async (jobId: number, jobTitle: string) => {
    if (!confirm(`Duplicate job "${jobTitle}"? This will create a copy of the job that you can edit.`)) {
      return
    }

    try {
      const response = await fetch('/api/admin/jobs/duplicate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify({ jobId })
      })

      const result = await response.json()

      if (!result.success) {
        throw new Error(result.error || 'Failed to duplicate job')
      }

      // Show success message with option to edit the new job
      const editNow = confirm(
        `Job duplicated successfully!\n\n` +
        `New job: "${result.data.newJob.title}" (ID: ${result.data.newJob.id})\n\n` +
        `Would you like to edit the duplicated job now?`
      )

      if (editNow) {
        // Redirect to edit page for the new job
        window.location.href = `/en/admin/jobs/edit/${result.data.newJob.id}`
      } else {
        // Just refresh the list to show the new job
        fetchJobs()
      }
    } catch (err) {
      console.error('Error duplicating job:', err)
      alert(err instanceof Error ? err.message : 'Failed to duplicate job')
    }
  }

  const handleGenerateJobURL = async (jobId: number, jobTitle: string) => {
    try {
      // Get the current domain
      const currentDomain = window.location.origin
      
      // Generate the job detail URL using the correct format
      const jobURL = `${currentDomain}/en/jobs/${jobId}`
      
      // Copy to clipboard
      await navigator.clipboard.writeText(jobURL)
      
      // Show success message
      alert(`Job URL copied to clipboard!\n\n${jobURL}\n\nYou can share this URL to let people view the job details for "${jobTitle}".`)
    } catch (err) {
      // Fallback if clipboard API is not available
      const currentDomain = window.location.origin
      const jobURL = `${currentDomain}/en/jobs/${jobId}`
      
      // Create a temporary textarea to copy the text
      const textarea = document.createElement('textarea')
      textarea.value = jobURL
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
      
      alert(`Job URL copied to clipboard!\n\n${jobURL}\n\nYou can share this URL to let people view the job details for "${jobTitle}".`)
    }
  }

  const handleStatusChange = async (jobId: number, newStatus: string) => {
    try {
      const response = await fetch('/api/admin/jobs', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify({ 
          jobId, 
          updates: { status: newStatus }
        })
      })

      const result = await response.json()

      if (!result.success) {
        throw new Error(result.error || 'Failed to update job status')
      }

      // Refresh the list
      fetchJobs()
    } catch (err) {
      console.error('Error updating job status:', err)
      alert(err instanceof Error ? err.message : 'Failed to update job status')
    }
  }

  const getStatusBadge = (status: string) => {
    const styles = {
      active: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
      inactive: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
      expired: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
    }
    return styles[status as keyof typeof styles] || styles.active
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const formatSalary = (min?: number, max?: number) => {
    if (!min && !max) return 'Not specified'
    if (min && max) return `RM${min.toLocaleString()} - RM${max.toLocaleString()}`
    if (min) return `RM${min.toLocaleString()}+`
    if (max) return `Up to RM${max.toLocaleString()}`
    return 'Negotiable'
  }

  if (loading && jobs.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-emerald-600 border-t-transparent"></div>
        <span className="ml-2 text-gray-600">Loading jobs...</span>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
        <div className="flex items-center">
          <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400 mr-2" />
          <span className="text-red-600 dark:text-red-400">{error}</span>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
            Job Management
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Create, edit, and manage job postings
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <Link
            href="/en/admin/jobs/new"
            className="inline-flex items-center px-4 py-2 bg-emerald-600 hover:bg-emerald-700 hover:shadow-lg text-white font-medium rounded-lg transition-all duration-200 group transform hover:-translate-y-0.5"
          >
            <Plus className="h-4 w-4 mr-2 group-hover:scale-110 transition-transform duration-200" />
            Create Job
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
          <div className="flex items-center">
            <Building2 className="h-8 w-8 text-emerald-600 dark:text-emerald-400" />
            <div className="ml-4">
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                {statusCounts.total}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Total Jobs
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
          <div className="flex items-center">
            <div className="h-8 w-8 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center">
              <span className="text-sm font-medium text-green-600 dark:text-green-400">✓</span>
            </div>
            <div className="ml-4">
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                {statusCounts.active}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Active
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
          <div className="flex items-center">
            <div className="h-8 w-8 rounded-full bg-yellow-100 dark:bg-yellow-900 flex items-center justify-center">
              <span className="text-sm font-medium text-yellow-600 dark:text-yellow-400">⏸</span>
            </div>
            <div className="ml-4">
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                {statusCounts.inactive}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Inactive
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
          <div className="flex items-center">
            <div className="h-8 w-8 rounded-full bg-red-100 dark:bg-red-900 flex items-center justify-center">
              <span className="text-sm font-medium text-red-600 dark:text-red-400">✗</span>
            </div>
            <div className="ml-4">
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                {statusCounts.expired}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Expired
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search jobs, companies, locations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
            />
          </div>
          
          <select
            value={companyFilter}
            onChange={(e) => setCompanyFilter(e.target.value)}
            className="w-full md:w-40 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
          >
            <option value="all">All Companies</option>
            {companies.map(company => (
              <option key={company.id} value={company.id.toString()}>
                {company.name}
              </option>
            ))}
          </select>

          <select
            value={employmentTypeFilter}
            onChange={(e) => setEmploymentTypeFilter(e.target.value)}
            className="w-full md:w-32 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
          >
            <option value="all">All Types</option>
            <option value="full-time">Full Time</option>
            <option value="part-time">Part Time</option>
            <option value="contract">Contract</option>
            <option value="internship">Internship</option>
          </select>

          <button 
            onClick={() => {
              setSearchTerm('')
              setCompanyFilter('all')
              setEmploymentTypeFilter('all')
              setPage(1)
              // fetchJobs will be called automatically by useEffect when state changes
            }}
            className="inline-flex items-center justify-center w-full md:w-auto px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 hover:border-gray-400 dark:hover:border-gray-500 transition-all duration-200 group whitespace-nowrap"
          >
            <Filter className="h-4 w-4 mr-2 group-hover:scale-110 transition-transform duration-200" />
            Clear Filters
          </button>
        </div>
      </div>

      {/* Job List */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-900">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Job Title
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Company
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Location
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Salary
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Applications
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Posted
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {jobs.map((job) => (
                <tr key={job.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="flex items-center">
                        <div className="text-sm font-medium text-gray-900 dark:text-white">
                          {job.title}
                        </div>
                        <button
                          className="ml-2 p-1 rounded text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-emerald-600 dark:hover:text-emerald-400 transition-all duration-200 group"
                          title="Generate Job URL"
                          onClick={() => handleGenerateJobURL(job.id, job.title)}
                        >
                          <ExternalLink className="h-3 w-3 group-hover:scale-110 transition-transform duration-200" />
                        </button>
                      </div>
                      {job.titleZh && (
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                          {job.titleZh}
                        </div>
                      )}
                      <div className="text-xs text-gray-400 dark:text-gray-500">
                        {job.employmentType} • {job.recruitType}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      {job.company.logo ? (
                        <img
                          src={job.company.logo}
                          alt={job.company.name}
                          className="h-8 w-8 rounded-full mr-3"
                        />
                      ) : (
                        <div className="h-8 w-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center mr-3">
                          <Building2 className="h-4 w-4 text-gray-500" />
                        </div>
                      )}
                      <div>
                        <div className="text-sm font-medium text-gray-900 dark:text-white">
                          {job.company.name}
                        </div>
                        {job.company.industry && (
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            {job.company.industry}
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900 dark:text-white">
                      {job.location}
                    </div>
                    {job.locationZh && (
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        {job.locationZh}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                    {formatSalary(job.salaryMin, job.salaryMax)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                    {job.applicationCount} applications
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <select
                      value={job.status}
                      onChange={(e) => handleStatusChange(job.id, e.target.value)}
                      className={`text-xs font-medium rounded-full px-2.5 py-0.5 border-0 focus:ring-2 focus:ring-emerald-500 ${getStatusBadge(job.status)}`}
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                      <option value="expired">Expired</option>
                    </select>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                    {formatDate(job.postedDate)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex justify-end space-x-2">
                      <Link
                        href={`/en/admin/jobs/edit/${job.id}`}
                        className="p-2 rounded-lg text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:text-emerald-300 dark:hover:bg-emerald-900/20 transition-all duration-200 group"
                        title="Edit Job"
                      >
                        <Edit className="h-4 w-4 group-hover:scale-110 transition-transform duration-200" />
                      </Link>
                      <button
                        className="p-2 rounded-lg text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:text-blue-400 dark:hover:text-blue-300 dark:hover:bg-blue-900/20 transition-all duration-200 group"
                        title="Duplicate Job"
                        onClick={() => handleDuplicateJob(job.id, job.title)}
                      >
                        <Copy className="h-4 w-4 group-hover:scale-110 transition-transform duration-200" />
                      </button>
                      <button 
                        className="p-2 rounded-lg text-red-600 hover:text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:text-red-300 dark:hover:bg-red-900/20 transition-all duration-200 group"
                        title="Delete Job"
                        onClick={() => initiateDeleteJob(job)}
                      >
                        <Trash2 className="h-4 w-4 group-hover:scale-110 transition-transform duration-200" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      <div className="bg-white dark:bg-gray-800 px-4 py-3 flex items-center justify-between border-t border-gray-200 dark:border-gray-700 sm:px-6 rounded-lg">
        <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-gray-700 dark:text-gray-300">
              Showing <span className="font-medium">{((page - 1) * 10) + 1}</span> to{' '}
              <span className="font-medium">{Math.min(page * 10, pagination.total)}</span> of{' '}
              <span className="font-medium">{pagination.total}</span> results
            </p>
          </div>
          <div>
            <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
              {/* Previous Button */}
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm font-medium text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>

              {/* Page Numbers */}
              {(() => {
                const totalPages = pagination.totalPages
                const current = page
                let startPage = Math.max(1, current - 2)
                let endPage = Math.min(totalPages, current + 2)

                // Adjust if we have less than 5 pages to show
                if (endPage - startPage < 4) {
                  if (startPage === 1) {
                    endPage = Math.min(totalPages, startPage + 4)
                  } else if (endPage === totalPages) {
                    startPage = Math.max(1, endPage - 4)
                  }
                }

                const pages = []
                for (let i = startPage; i <= endPage; i++) {
                  pages.push(i)
                }

                return pages.map(pageNum => (
                  <button
                    key={pageNum}
                    onClick={() => setPage(pageNum)}
                    className={`relative inline-flex items-center px-3 py-2 border text-sm font-medium ${
                      pageNum === current
                        ? 'bg-emerald-50 dark:bg-emerald-900 border-emerald-500 text-emerald-600 dark:text-emerald-400 z-10'
                        : 'bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-600'
                    }`}
                  >
                    {pageNum}
                  </button>
                ))
              })()}

              {/* Next Button */}
              <button
                onClick={() => setPage(p => p + 1)}
                disabled={!pagination.hasMore}
                className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm font-medium text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </nav>
          </div>
        </div>
      </div>

      {/* Secure Delete Confirmation Dialog */}
      <SecureConfirmDialog
        isOpen={deleteDialog.isOpen}
        onClose={() => setDeleteDialog({ isOpen: false, jobId: null, jobTitle: '', applicationCount: 0 })}
        onConfirm={handleDeleteJob}
        title="Delete Job Posting"
        message={`You are about to permanently delete the job "${deleteDialog.jobTitle}". This action cannot be undone.`}
        confirmText="Delete Job"
        dangerLevel={deleteDialog.applicationCount > 0 ? 'critical' : 'high'}
        itemCount={deleteDialog.applicationCount}
        affectedItems={deleteDialog.applicationCount > 0 ? [`${deleteDialog.applicationCount} job applications will be deleted`] : []}
      />
    </div>
  )
}