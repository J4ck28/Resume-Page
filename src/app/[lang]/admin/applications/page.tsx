'use client'

import { useState, useEffect, useCallback } from 'react'
import { Search, Filter, Download, Eye, FileText, AlertCircle, User, Briefcase, Calendar, Mail, Phone } from 'lucide-react'
import { adminApi, useAdminApiError } from '@/lib/admin-api'

interface JobApplication {
  id: string
  userId: string
  jobId: number
  status: 'pending' | 'reviewing' | 'interviewed' | 'accepted' | 'rejected'
  coverLetter: string
  customResumeUrl: string | null
  applicantFirstName: string
  applicantLastName: string
  applicantPhone: string
  applicantNationality: string | null
  applicantWechatId: string | null
  appliedAt: string
  updatedAt: string
  job: {
    jobId: number
    titleEng: string
    titleZh: string | null
    company: string
    location: string
  }
  user: {
    id: string
    email: string
    phone: string | null
    isVerified: boolean
    primaryResumeUrl: string | null
    major: string | null
  }
}

interface ApplicationResponse {
  success: boolean
  data?: {
    applications: JobApplication[]
    pagination: {
      page: number
      limit: number
      total: number
      totalPages: number
      hasMore: boolean
    }
    statusCounts: {
      total: number
      pending: number
      reviewing: number
      interviewed: number
      accepted: number
      rejected: number
    }
  }
  error?: string
}

const statusConfig = {
  pending: {
    label: 'Pending',
    color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
    options: ['reviewing', 'interviewed', 'accepted', 'rejected']
  },
  reviewing: {
    label: 'Reviewing',
    color: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
    options: ['pending', 'interviewed', 'accepted', 'rejected']
  },
  interviewed: {
    label: 'Interviewed',
    color: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
    options: ['pending', 'reviewing', 'accepted', 'rejected']
  },
  accepted: {
    label: 'Accepted',
    color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    options: ['pending', 'reviewing', 'interviewed', 'rejected']
  },
  rejected: {
    label: 'Rejected',
    color: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
    options: ['pending', 'reviewing', 'interviewed', 'accepted']
  }
}

export default function ApplicationManagementPage() {
  const [applications, setApplications] = useState<JobApplication[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { handleApiError } = useAdminApiError()
  const [searchTerm, setSearchTerm] = useState('')
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 0,
    hasMore: false
  })
  const [statusCounts, setStatusCounts] = useState({
    total: 0,
    pending: 0,
    reviewing: 0,
    interviewed: 0,
    accepted: 0,
    rejected: 0
  })

  // Debounce search term
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm)
    }, 500)

    return () => clearTimeout(timer)
  }, [searchTerm])

  // Reset page when search or status changes
  useEffect(() => {
    setPage(1)
  }, [debouncedSearchTerm, statusFilter])

  const fetchApplications = async () => {
    setLoading(true)
    setError(null)

    const params = new URLSearchParams({
      page: page.toString(),
      limit: '10',
      ...(debouncedSearchTerm && { search: debouncedSearchTerm }),
      ...(statusFilter !== 'all' && { status: statusFilter })
    })

    const response = await adminApi.get(`/api/admin/applications?${params}`)
    
    const apiError = handleApiError(response, 'Failed to fetch applications')
    if (apiError) {
      setError(apiError)
      setLoading(false)
      return
    }

    if (response.success && response.data) {
      setApplications(response.data.applications)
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
    fetchApplications()
  }, [page, debouncedSearchTerm, statusFilter])

  const handleStatusChange = async (applicationId: string, newStatus: string) => {
    const response = await adminApi.put('/api/admin/applications/status', {
      applicationId,
      status: newStatus
    })

    const apiError = handleApiError(response, 'Failed to update application status')
    if (apiError) {
      alert(apiError)
      return
    }

    if (response.success) {
      // Refresh the list
      fetchApplications()
    }
  }

  const handlePreviewResume = async (resumeUrl: string | null, applicantName: string) => {
    if (!resumeUrl) {
      alert('No resume available for this application')
      return
    }

    try {
      window.open(resumeUrl, '_blank')
    } catch (err) {
      console.error('Error previewing resume:', err)
      alert('Failed to preview resume')
    }
  }

  const handleDownloadResume = async (resumeUrl: string | null, applicantName: string) => {
    if (!resumeUrl) {
      alert('No resume available for this application')
      return
    }

    try {
      const response = await fetch(resumeUrl)
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${applicantName.replace(/\s+/g, '_')}_resume.pdf`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      window.URL.revokeObjectURL(url)
    } catch (err) {
      console.error('Error downloading resume:', err)
      alert('Failed to download resume')
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const getUserInitials = (firstName: string, lastName: string) => {
    return `${firstName[0]}${lastName[0]}`.toUpperCase()
  }

  if (loading && applications.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-emerald-600 border-t-transparent"></div>
        <span className="ml-2 text-gray-600">Loading applications...</span>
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
            Application Management
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            View and manage job applications submitted by users
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        {Object.entries(statusConfig).map(([status, config]) => {
          const count = statusCounts[status as keyof typeof statusCounts] || 0
          return (
            <div key={status} className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
              <div className="flex items-center">
                <div className="h-8 w-8 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                  <span className="text-xs font-medium text-gray-600 dark:text-gray-400">
                    {status[0].toUpperCase()}
                  </span>
                </div>
                <div className="ml-4">
                  <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                    {count}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {config.label}
                  </p>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by applicant name, job title, or company..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
            />
          </div>
          
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full md:w-36 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
          >
            <option value="all">All Status</option>
            {Object.entries(statusConfig).map(([status, config]) => (
              <option key={status} value={status}>{config.label}</option>
            ))}
          </select>

          <button 
            onClick={() => {
              setSearchTerm('')
              setStatusFilter('all')
              setPage(1)
              // fetchApplications will be called automatically by useEffect when state changes
            }}
            className="inline-flex items-center justify-center w-full md:w-auto px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 hover:border-gray-400 dark:hover:border-gray-500 transition-all duration-200 group whitespace-nowrap"
          >
            <Filter className="h-4 w-4 mr-2 group-hover:scale-110 transition-transform duration-200" />
            Clear Filters
          </button>
        </div>
      </div>

      {/* Applications List */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-900">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Applicant
                </th>
                <th className="px-4 py-3 w-28 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Major
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Job
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  WeChat ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Applied
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {applications.map((application) => {
                const resumeUrl = application.customResumeUrl || application.user.primaryResumeUrl
                const applicantName = `${application.applicantFirstName} ${application.applicantLastName}`

                return (
                  <tr key={application.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="h-10 w-10 rounded-full bg-emerald-100 dark:bg-emerald-900 flex items-center justify-center">
                          <span className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
                            {getUserInitials(application.applicantFirstName, application.applicantLastName)}
                          </span>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900 dark:text-white">
                            {applicantName}
                          </div>
                          <div className="text-sm text-gray-500 dark:text-gray-400 flex items-center">
                            <Mail className="h-3 w-3 mr-1" />
                            {application.user.email}
                          </div>
                          <div className="text-xs text-gray-400 dark:text-gray-500 flex items-center">
                            <Phone className="h-3 w-3 mr-1" />
                            {application.applicantPhone}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 w-28">
                      <div className="text-sm text-gray-900 dark:text-white truncate" title={application.user.major || 'Not specified'}>
                        {application.user.major || (
                          <span className="text-gray-400 italic">Not specified</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <Briefcase className="h-4 w-4 text-gray-400 mr-2" />
                        <div>
                          <div className="text-sm text-gray-900 dark:text-white">
                            {application.job.titleEng}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            {application.job.company} • {application.job.location}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 dark:text-white">
                        {application.applicantWechatId || (
                          <span className="text-gray-400 italic">Not provided</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <select
                        value={application.status}
                        onChange={(e) => {
                          if (e.target.value !== application.status) {
                            handleStatusChange(application.id, e.target.value)
                          }
                        }}
                        className={`text-xs font-medium rounded-full px-2.5 py-0.5 border-0 focus:ring-2 focus:ring-emerald-500 ${statusConfig[application.status as keyof typeof statusConfig].color}`}
                      >
                        <option value="pending">Pending</option>
                        <option value="reviewing">Reviewing</option>
                        <option value="interviewed">Interviewed</option>
                        <option value="accepted">Accepted</option>
                        <option value="rejected">Rejected</option>
                      </select>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                      <div className="flex items-center">
                        <Calendar className="h-3 w-3 mr-1" />
                        {formatDate(application.appliedAt)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end space-x-2">
                        <button 
                          className={`p-2 rounded-lg transition-all duration-200 group ${
                            resumeUrl 
                              ? 'text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:text-gray-200 dark:hover:bg-gray-700' 
                              : 'text-gray-300 cursor-not-allowed opacity-50'
                          }`}
                          title="Preview Resume"
                          onClick={() => handlePreviewResume(resumeUrl, applicantName)}
                          disabled={!resumeUrl}
                        >
                          <Eye className={`h-4 w-4 ${resumeUrl ? 'group-hover:scale-110 transition-transform duration-200' : ''}`} />
                        </button>
                        <button 
                          className={`p-2 rounded-lg transition-all duration-200 group ${
                            resumeUrl 
                              ? 'text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:text-emerald-300 dark:hover:bg-emerald-900/20' 
                              : 'text-gray-300 cursor-not-allowed opacity-50'
                          }`}
                          title="Download Resume"
                          onClick={() => handleDownloadResume(resumeUrl, applicantName)}
                          disabled={!resumeUrl}
                        >
                          <Download className={`h-4 w-4 ${resumeUrl ? 'group-hover:scale-110 transition-transform duration-200' : ''}`} />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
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
    </div>
  )
}