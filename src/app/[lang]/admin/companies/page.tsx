'use client'

import { useState, useEffect } from 'react'
import { Plus, Search, Filter, Edit, Trash2, Eye, AlertCircle, Building2, Globe, MapPin } from 'lucide-react'
import Link from 'next/link'
import { adminApi, useAdminApiError } from '@/lib/admin-api'
import { SecureConfirmDialog } from '@/components/admin/SecureConfirmDialog'

interface Company {
  company_id: number
  name: string
  website: string
  description?: string
  address?: string
  niche?: string
  benefits?: any
  logo_url?: string
  created_at: string
  updated_at: string
}

interface CompaniesResponse {
  success: boolean
  data?: {
    companies: Company[]
    pagination: {
      page: number
      limit: number
      total: number
      totalPages: number
      hasMore: boolean
    }
    nicheCounts: {
      total: number
      [key: string]: number
    }
    companyCounts: {
      total: number
      withWebsites: number
      withAddresses: number
      withBenefits: number
    }
  }
  error?: string
}

export default function CompanyManagementPage() {
  const [companies, setCompanies] = useState<Company[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { handleApiError, handleCriticalAction } = useAdminApiError()
  const [searchTerm, setSearchTerm] = useState('')
  const [nicheFilter, setNicheFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 0,
    hasMore: false
  })
  const [nicheCounts, setNicheCounts] = useState<{[key: string]: number}>({
    total: 0
  })
  const [companyCounts, setCompanyCounts] = useState({
    total: 0,
    withWebsites: 0,
    withAddresses: 0,
    withBenefits: 0
  })
  const [deleteDialog, setDeleteDialog] = useState<{
    isOpen: boolean
    companyId: number | null
    companyName: string
    jobCount: number
  }>({
    isOpen: false,
    companyId: null,
    companyName: '',
    jobCount: 0
  })

  const fetchCompanies = async () => {
    try {
      setLoading(true)
      setError(null)

      const params = new URLSearchParams({
        page: page.toString(),
        limit: '10',
        ...(searchTerm && { search: searchTerm }),
        ...(nicheFilter !== 'all' && { niche: nicheFilter })
      })

      const response = await fetch(`/api/admin/companies?${params}`, {
        credentials: 'include'
      })
      
      const result: CompaniesResponse = await response.json()

      if (!result.success) {
        throw new Error(result.error || 'Failed to fetch companies')
      }

      if (result.data) {
        setCompanies(result.data.companies)
        setPagination({
          total: result.data.pagination.total,
          totalPages: result.data.pagination.totalPages,
          hasMore: result.data.pagination.hasMore
        })
        setNicheCounts(result.data.nicheCounts)
        setCompanyCounts(result.data.companyCounts)
      }
    } catch (err) {
      console.error('Error fetching companies:', err)
      setError(err instanceof Error ? err.message : 'Failed to fetch companies')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCompanies()
  }, [page, nicheFilter])

  // Debounced search effect
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (page !== 1) {
        setPage(1) // Reset to first page when searching
      } else {
        fetchCompanies()
      }
    }, 500) // 500ms delay

    return () => clearTimeout(timeoutId)
  }, [searchTerm])

  const initiateDeleteCompany = (company: Company) => {
    setDeleteDialog({
      isOpen: true,
      companyId: company.company_id,
      companyName: company.name,
      jobCount: company.job_count || 0
    })
  }

  const handleDeleteCompany = async () => {
    if (!deleteDialog.companyId) return

    const response = await handleCriticalAction(
      `delete company "${deleteDialog.companyName}"`,
      () => adminApi.delete('/api/admin/companies', { 
        body: JSON.stringify({ companyId: deleteDialog.companyId }) 
      })
    )

    if (response?.success) {
      console.log(`Successfully deleted company: ${deleteDialog.companyName}`)
      fetchCompanies() // Refresh the list
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const truncateText = (text: string | undefined, maxLength: number) => {
    if (!text) return 'N/A'
    return text.length > maxLength ? `${text.substring(0, maxLength)}...` : text
  }

  if (loading && companies.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-emerald-600 border-t-transparent"></div>
        <span className="ml-2 text-gray-600">Loading companies...</span>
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
            Company Management
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Create, edit, and manage company profiles
          </p>
        </div>
        <div className="flex items-center space-x-3">
         
          <Link
            href="/en/admin/companies/new"
            className="inline-flex items-center px-4 py-2 bg-emerald-600 hover:bg-emerald-700 hover:shadow-lg text-white font-medium rounded-lg transition-all duration-200 group transform hover:-translate-y-0.5"
          >
            <Plus className="h-4 w-4 mr-2 group-hover:scale-110 transition-transform duration-200" />
            Add Company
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
                {companyCounts.total}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Total Companies
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
          <div className="flex items-center">
            <Globe className="h-8 w-8 text-blue-600 dark:text-blue-400" />
            <div className="ml-4">
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                {companyCounts.withWebsites}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                With Websites
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
          <div className="flex items-center">
            <MapPin className="h-8 w-8 text-purple-600 dark:text-purple-400" />
            <div className="ml-4">
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                {companyCounts.withAddresses}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                With Addresses
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
          <div className="flex items-center">
            <div className="h-8 w-8 rounded-full bg-orange-100 dark:bg-orange-900 flex items-center justify-center">
              <span className="text-sm font-medium text-orange-600 dark:text-orange-400">★</span>
            </div>
            <div className="ml-4">
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                {companyCounts.withBenefits}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                With Benefits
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
              placeholder="Search companies, websites, niches..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
            />
          </div>
          
          <select
            value={nicheFilter}
            onChange={(e) => setNicheFilter(e.target.value)}
            className="w-full md:w-40 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
          >
            <option value="all">All Niches</option>
            <option value="technology">Technology</option>
            <option value="finance">Finance</option>
            <option value="healthcare">Healthcare</option>
            <option value="education">Education</option>
            <option value="retail">Retail</option>
            <option value="manufacturing">Manufacturing</option>
            <option value="consulting">Consulting</option>
            <option value="other">Other</option>
          </select>

          <button 
            onClick={() => {
              setSearchTerm('')
              setNicheFilter('all')
              setPage(1)
              // fetchCompanies will be called automatically by useEffect when state changes
            }}
            className="inline-flex items-center justify-center w-full md:w-auto px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 hover:border-gray-400 dark:hover:border-gray-500 transition-all duration-200 group whitespace-nowrap"
          >
            <Filter className="h-4 w-4 mr-2 group-hover:scale-110 transition-transform duration-200" />
            Clear Filters
          </button>
        </div>
      </div>

      {/* Company List */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-900">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Company
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Website
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Niche
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Address
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Created
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {companies.map((company) => (
                <tr key={company.company_id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      {company.logo_url ? (
                        <img
                          src={company.logo_url}
                          alt={company.name}
                          className="h-10 w-10 rounded-full mr-3 object-cover"
                        />
                      ) : (
                        <div className="h-10 w-10 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center mr-3">
                          <Building2 className="h-5 w-5 text-gray-500" />
                        </div>
                      )}
                      <div>
                        <div className="text-sm font-medium text-gray-900 dark:text-white">
                          {company.name}
                        </div>
                        {company.description && (
                          <div className="text-sm text-gray-500 dark:text-gray-400">
                            {truncateText(company.description, 50)}
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {company.website ? (
                      <a
                        href={company.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 text-sm"
                      >
                        {company.website.replace(/^https?:\/\//, '')}
                      </a>
                    ) : (
                      <span className="text-gray-400 text-sm">No website</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {company.niche ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                        {company.niche}
                      </span>
                    ) : (
                      <span className="text-gray-400 text-sm">Not specified</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                    {truncateText(company.address, 30)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                    {formatDate(company.created_at)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex justify-end space-x-2">
                      <Link
                        href={`/en/admin/companies/edit/${company.company_id}`}
                        className="p-2 rounded-lg text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:text-emerald-300 dark:hover:bg-emerald-900/20 transition-all duration-200 group"
                        title="Edit Company"
                      >
                        <Edit className="h-4 w-4 group-hover:scale-110 transition-transform duration-200" />
                      </Link>
                      <button 
                        className="p-2 rounded-lg text-red-600 hover:text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:text-red-300 dark:hover:bg-red-900/20 transition-all duration-200 group"
                        title="Delete Company"
                        onClick={() => initiateDeleteCompany(company)}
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
        onClose={() => setDeleteDialog({ isOpen: false, companyId: null, companyName: '', jobCount: 0 })}
        onConfirm={handleDeleteCompany}
        title="Delete Company"
        message={`You are about to permanently delete "${deleteDialog.companyName}". This action cannot be undone.`}
        confirmText="Delete Company"
        dangerLevel={deleteDialog.jobCount > 0 ? 'critical' : 'high'}
        itemCount={deleteDialog.jobCount}
        affectedItems={deleteDialog.jobCount > 0 ? [`${deleteDialog.jobCount} job posting${deleteDialog.jobCount > 1 ? 's' : ''} will be deleted`] : []}
      />
    </div>
  )
}