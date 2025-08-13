'use client'

import { useState, useEffect } from 'react'
import { Search, Filter, Download, Eye, FileText, AlertCircle, User, ArrowUpDown, ArrowUp, ArrowDown, Calendar, Upload } from 'lucide-react'
import Link from 'next/link'

interface Resume {
  id: string
  user: {
    id: string
    name: string
    email: string
    phone?: string
    avatar?: string
    title?: string
    location?: string
    major?: string
    highest_degree?: string
    isVerified: boolean
    role: string
    joinedAt: string
  }
  fileName: string
  fileUrl: string
  fileSize: number
  fileType: string
  isPrimary: boolean
  uploadedAt: string
  applicationCount: number
}

interface ResumeResponse {
  success: boolean
  data?: {
    resumes: Resume[]
    pagination: {
      page: number
      limit: number
      total: number
      totalPages: number
      hasMore: boolean
    }
    resumeCounts: {
      total: number
      primaryResumes: number
      uploadedToday: number
      verifiedUsers: number
    }
  }
  error?: string
}

export default function ResumeManagementPage() {
  const [resumes, setResumes] = useState<Resume[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 0,
    hasMore: false
  })
  const [resumeCounts, setResumeCounts] = useState({
    total: 0,
    primaryResumes: 0,
    uploadedToday: 0,
    verifiedUsers: 0
  })

  const fetchResumes = async () => {
    try {
      setLoading(true)
      setError(null)

      const params = new URLSearchParams({
        page: page.toString(),
        limit: '10',
        ...(searchTerm && { search: searchTerm }),
        ...(statusFilter !== 'all' && { status: statusFilter }),
        sort: sortOrder
      })

      const response = await fetch(`/api/admin/resumes?${params}`, {
        credentials: 'include'
      })
      
      const result: ResumeResponse = await response.json()

      if (!result.success) {
        throw new Error(result.error || 'Failed to fetch resumes')
      }

      if (result.data) {
        setResumes(result.data.resumes)
        setPagination({
          total: result.data.pagination.total,
          totalPages: result.data.pagination.totalPages,
          hasMore: result.data.pagination.hasMore
        })
        setResumeCounts(result.data.resumeCounts)
      }
    } catch (err) {
      console.error('Error fetching resumes:', err)
      setError(err instanceof Error ? err.message : 'Failed to fetch resumes')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchResumes()
  }, [page, statusFilter, sortOrder])

  // Debounced search effect
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (page !== 1) {
        setPage(1) // Reset to first page when searching
      } else {
        fetchResumes()
      }
    }, 500) // 500ms delay

    return () => clearTimeout(timeoutId)
  }, [searchTerm])

  const toggleSortOrder = () => {
    setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
    setPage(1) // Reset to first page when sorting changes
  }

  const handlePreviewResume = async (resumeId: string, fileName: string) => {
    try {
      // Use the admin preview API endpoint that handles signed URLs
      const previewUrl = `/api/admin/resumes/preview?resumeId=${resumeId}`
      
      // First check if the preview API is working
      const response = await fetch(previewUrl, { method: 'HEAD' })
      
      if (!response.ok) {
        // If there's an error, get the details
        const errorResponse = await fetch(previewUrl)
        const errorData = await errorResponse.json()
        
        if (errorData.error?.includes('bucket not found') || errorData.error?.includes('Bucket not found')) {
          const message = `Storage Setup Required:\n\n${errorData.details}\n\nSteps to fix:\n${errorData.instructions?.join('\n') || '1. Contact your administrator'}`
          alert(message)
          return
        }
        
        alert(`Preview failed: ${errorData.error || 'Unknown error'}`)
        return
      }
      
      // If successful, open the preview
      window.open(previewUrl, '_blank')
    } catch (err) {
      console.error('Error previewing resume:', err)
      alert('Failed to preview resume. Please check your network connection.')
    }
  }

  const handleDownloadResume = async (resumeId: string, fileName: string) => {
    try {
      // Use the admin download API endpoint that handles signed URLs
      const response = await fetch(`/api/admin/resumes/download?resumeId=${resumeId}`)
      const result = await response.json()

      if (!result.success) {
        if (result.error?.includes('bucket not found') || result.error?.includes('Bucket not found')) {
          const message = `Storage Setup Required:\n\n${result.details}\n\nPlease contact your administrator to set up the storage bucket.`
          alert(message)
          return
        }
        
        alert(`Download failed: ${result.error || 'Unknown error'}`)
        return
      }

      // Use the signed URL to download the file
      const downloadResponse = await fetch(result.data.downloadUrl)
      const blob = await downloadResponse.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = result.data.fileName
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      window.URL.revokeObjectURL(url)
    } catch (err) {
      console.error('Error downloading resume:', err)
      alert('Failed to download resume. Please check your network connection.')
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const getUserInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase()
  }

  if (loading && resumes.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-emerald-600 border-t-transparent"></div>
        <span className="ml-2 text-gray-600">Loading resumes...</span>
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
            Resume Management
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            View and manage user uploaded resumes
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <Link
            href="/en/admin/resumes/manual-upload"
            className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 hover:shadow-lg text-white font-medium rounded-lg transition-all duration-200 group transform hover:-translate-y-0.5"
          >
            <Upload className="h-4 w-4 mr-2 group-hover:scale-110 transition-transform duration-200" />
            Manual Upload
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
          <div className="flex items-center">
            <FileText className="h-8 w-8 text-emerald-600 dark:text-emerald-400" />
            <div className="ml-4">
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                {resumeCounts.total}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Total Resumes
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
          <div className="flex items-center">
            <div className="h-8 w-8 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
              <span className="text-sm font-medium text-blue-600 dark:text-blue-400">1°</span>
            </div>
            <div className="ml-4">
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                {resumeCounts.primaryResumes}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Primary Resumes
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
          <div className="flex items-center">
            <Calendar className="h-8 w-8 text-purple-600 dark:text-purple-400" />
            <div className="ml-4">
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                {resumeCounts.uploadedToday}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Uploaded Today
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
                {resumeCounts.verifiedUsers}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Verified Users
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
              placeholder="Search by user name, email, or file name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
            />
          </div>
          
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full md:w-40 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
          >
            <option value="all">All Users</option>
            <option value="verified">Verified Users</option>
            <option value="unverified">Unverified Users</option>
          </select>

          <button 
            onClick={() => {
              setSearchTerm('')
              setStatusFilter('all')
              setSortOrder('desc')
              setPage(1)
              // fetchResumes will be called automatically by useEffect when state changes
            }}
            className="inline-flex items-center justify-center w-full md:w-auto px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 hover:border-gray-400 dark:hover:border-gray-500 transition-all duration-200 group whitespace-nowrap"
          >
            <Filter className="h-4 w-4 mr-2 group-hover:scale-110 transition-transform duration-200" />
            Clear Filters
          </button>
        </div>
      </div>

      {/* Resume List */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-900">
              <tr>
                <th className="pl-6 pr-2 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  User
                </th>
                <th className="pl-2 pr-4 py-3 w-28 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Major
                </th>
                <th className="pl-2 pr-4 py-3 w-32 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Highest Degree
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Uploaded
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {resumes.map((resume) => (
                <tr key={resume.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                  <td className="pl-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="h-10 w-10 rounded-full bg-emerald-100 dark:bg-emerald-900 flex items-center justify-center">
                        {resume.user.avatar ? (
                          <img
                            src={resume.user.avatar}
                            alt={resume.user.name}
                            className="h-10 w-10 rounded-full"
                          />
                        ) : (
                          <span className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
                            {getUserInitials(resume.user.name)}
                          </span>
                        )}
                      </div>
                      <div className="ml-4">
                        <div className="flex items-center">
                          <div className="text-sm font-medium text-gray-900 dark:text-white">
                            {resume.user.name}
                          </div>
                          {resume.isPrimary && (
                            <span className="ml-2 inline-flex items-center px-1.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                              Primary
                            </span>
                          )}
                          {resume.user.isVerified && (
                            <span className="ml-1 inline-flex items-center">
                              <div className="h-4 w-4 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center">
                                <span className="text-xs text-green-600 dark:text-green-400">✓</span>
                              </div>
                            </span>
                          )}
                        </div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                          {resume.user.email}
                        </div>
                        {resume.user.phone && (
                          <div className="text-xs text-gray-400 dark:text-gray-500">
                            {resume.user.phone}
                          </div>
                        )}
                        {resume.user.title && (
                          <div className="text-xs text-gray-400 dark:text-gray-500">
                            {resume.user.title}
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="pl-1 pr-4 py-4 w-28 text-sm text-gray-900 dark:text-white">
                    <div className="truncate" title={resume.user.major || 'Not specified'}>
                      {resume.user.major || (
                        <span className="text-gray-400 italic">Not specified</span>
                      )}
                    </div>
                  </td>
                  <td className="pl-1 pr-4 py-4 w-32 text-sm text-gray-900 dark:text-white">
                    <div className="truncate" title={resume.user.highest_degree || 'Not specified'}>
                      {resume.user.highest_degree || (
                        <span className="text-gray-400 italic">Not specified</span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                    {formatDate(resume.uploadedAt)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex justify-end space-x-2">
                      <button 
                        className="p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:text-gray-200 dark:hover:bg-gray-700 transition-all duration-200 group" 
                        title="Preview"
                        onClick={() => handlePreviewResume(resume.id, resume.fileName)}
                      >
                        <Eye className="h-4 w-4 group-hover:scale-110 transition-transform duration-200" />
                      </button>
                      <button 
                        className="p-2 rounded-lg text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:text-emerald-300 dark:hover:bg-emerald-900/20 transition-all duration-200 group" 
                        title="Download"
                        onClick={() => handleDownloadResume(resume.id, resume.fileName)}
                      >
                        <Download className="h-4 w-4 group-hover:scale-110 transition-transform duration-200" />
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
    </div>
  )
}