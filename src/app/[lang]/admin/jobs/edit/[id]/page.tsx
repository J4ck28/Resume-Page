'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { ArrowLeft, Save, AlertCircle, Building2, Search, ChevronDown } from 'lucide-react'
import Link from 'next/link'

interface Company {
  company_id: number
  name: string
  logo_url?: string
  website: string
  niche?: string
}

interface EditJobFormData {
  title_eng: string
  title_zh: string
  description_eng: string
  description_zh: string
  requirements_eng: string
  requirements_zh: string
  location_eng: string
  location_zh: string
  salary_min: string
  salary_max: string
  employment_type: string
  recruit_type: string
  work_mode: string[]
  company_id: string
  status: string
  expires_at: string
}

export default function EditJobPage() {
  const router = useRouter()
  const params = useParams()
  const jobId = params.id as string
  
  const [companies, setCompanies] = useState<Company[]>([])
  const [loading, setLoading] = useState(false)
  const [companiesLoading, setCompaniesLoading] = useState(true)
  const [jobLoading, setJobLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  // Company search functionality
  const [companySearchTerm, setCompanySearchTerm] = useState('')
  const [showCompanyDropdown, setShowCompanyDropdown] = useState(false)
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null)
  const companyDropdownRef = useRef<HTMLDivElement>(null)
  
  const [formData, setFormData] = useState<EditJobFormData>({
    title_eng: '',
    title_zh: '',
    description_eng: '',
    description_zh: '',
    requirements_eng: '',
    requirements_zh: '',
    location_eng: '',
    location_zh: '',
    salary_min: '',
    salary_max: '',
    employment_type: 'full-time',
    recruit_type: 'social',
    work_mode: ['onsite'],
    company_id: '',
    status: 'active',
    expires_at: ''
  })

  // Filter companies based on search term
  const filteredCompanies = companies.filter(company =>
    company.name.toLowerCase().includes(companySearchTerm.toLowerCase()) ||
    (company.niche && company.niche.toLowerCase().includes(companySearchTerm.toLowerCase()))
  )

  // Fetch companies for the dropdown
  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        const response = await fetch('/api/admin/companies?simple=true', {
          credentials: 'include'
        })
        
        const result = await response.json()
        
        if (result.success) {
          setCompanies(result.data)
        } else {
          setError('Failed to load companies')
        }
      } catch (err) {
        console.error('Error fetching companies:', err)
        setError('Failed to load companies')
      } finally {
        setCompaniesLoading(false)
      }
    }

    fetchCompanies()
  }, [])

  // Fetch job data for editing
  useEffect(() => {
    const fetchJobData = async () => {
      if (!jobId) return

      try {
        setJobLoading(true)
        const response = await fetch(`/api/admin/jobs/${jobId}`, {
          credentials: 'include'
        })
        
        const result = await response.json()
        
        if (result.success && result.data) {
          const job = result.data
          
          // Convert the job data to form format
          setFormData({
            title_eng: job.title || '',
            title_zh: job.titleZh || '',
            description_eng: job.description || '',
            description_zh: job.descriptionZh || '',
            requirements_eng: job.requirements || '',
            requirements_zh: job.requirementsZh || '',
            location_eng: job.location || '',
            location_zh: job.locationZh || '',
            salary_min: job.salaryMin ? job.salaryMin.toString() : '',
            salary_max: job.salaryMax ? job.salaryMax.toString() : '',
            employment_type: job.employmentType || 'full-time',
            recruit_type: job.recruitType || 'social',
            work_mode: job.workMode || ['onsite'],
            company_id: job.company.id.toString(),
            status: job.status || 'active',
            expires_at: job.expiresAt ? new Date(job.expiresAt).toISOString().slice(0, 16) : ''
          })

          // Set the selected company
          setSelectedCompany(job.company)
          setCompanySearchTerm(job.company.name)
        } else {
          setError('Failed to load job data')
        }
      } catch (err) {
        console.error('Error fetching job data:', err)
        setError('Failed to load job data')
      } finally {
        setJobLoading(false)
      }
    }

    fetchJobData()
  }, [jobId])

  // Handle click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (companyDropdownRef.current && !companyDropdownRef.current.contains(event.target as Node)) {
        setShowCompanyDropdown(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  const handleInputChange = (field: keyof EditJobFormData, value: string | string[]) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleWorkModeChange = (mode: string, checked: boolean) => {
    if (checked) {
      setFormData(prev => ({
        ...prev,
        work_mode: [...prev.work_mode, mode]
      }))
    } else {
      setFormData(prev => ({
        ...prev,
        work_mode: prev.work_mode.filter(m => m !== mode)
      }))
    }
  }

  const handleCompanySelect = (company: Company) => {
    setSelectedCompany(company)
    setCompanySearchTerm(company.name)
    setFormData(prev => ({
      ...prev,
      company_id: company.company_id.toString()
    }))
    setShowCompanyDropdown(false)
  }

  const handleCompanySearchChange = (value: string) => {
    setCompanySearchTerm(value)
    setShowCompanyDropdown(true)
    
    // Clear selection if search doesn't match selected company
    if (selectedCompany && !selectedCompany.name.toLowerCase().includes(value.toLowerCase())) {
      setSelectedCompany(null)
      setFormData(prev => ({
        ...prev,
        company_id: ''
      }))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.title_eng || !formData.company_id) {
      setError('Title (English) and Company are required')
      return
    }

    if (formData.work_mode.length === 0) {
      setError('Please select at least one work mode')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/admin/jobs', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify({
          jobId: parseInt(jobId),
          updates: {
            title_eng: formData.title_eng,
            title_zh: formData.title_zh || null,
            description_eng: formData.description_eng || null,
            description_zh: formData.description_zh || null,
            requirements_eng: formData.requirements_eng || null,
            requirements_zh: formData.requirements_zh || null,
            location_eng: formData.location_eng || null,
            location_zh: formData.location_zh || null,
            salary_min: formData.salary_min ? parseInt(formData.salary_min) : null,
            salary_max: formData.salary_max ? parseInt(formData.salary_max) : null,
            employment_type: formData.employment_type,
            recruit_type: formData.recruit_type,
            work_mode: formData.work_mode,
            company_id: parseInt(formData.company_id),
            status: formData.status,
            expires_at: formData.expires_at || null
          }
        })
      })

      const result = await response.json()

      if (result.success) {
        router.push('/en/admin/jobs')
      } else {
        setError(result.error || 'Failed to update job')
      }
    } catch (err) {
      console.error('Error updating job:', err)
      setError('Failed to update job')
    } finally {
      setLoading(false)
    }
  }

  if (companiesLoading || jobLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-emerald-600 border-t-transparent"></div>
        <span className="ml-2 text-gray-600">Loading job data...</span>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link
            href="/en/admin/jobs"
            className="inline-flex items-center px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Jobs
          </Link>
          <div>
            <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
              Edit Job
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Update job posting information
            </p>
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
          <div className="flex items-center">
            <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400 mr-2" />
            <span className="text-red-600 dark:text-red-400">{error}</span>
          </div>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-medium text-gray-900 dark:text-white mb-6">
            Basic Information
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Job Title English */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Job Title (English) *
              </label>
              <input
                type="text"
                value={formData.title_eng}
                onChange={(e) => handleInputChange('title_eng', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                placeholder="e.g. Senior Software Engineer"
                required
              />
            </div>

            {/* Job Title Chinese */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Job Title (Chinese)
              </label>
              <input
                type="text"
                value={formData.title_zh}
                onChange={(e) => handleInputChange('title_zh', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                placeholder="e.g. 高级软件工程师"
              />
            </div>

            {/* Company */}
            <div className="relative" ref={companyDropdownRef}>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Company *
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={companySearchTerm}
                  onChange={(e) => handleCompanySearchChange(e.target.value)}
                  onFocus={() => setShowCompanyDropdown(true)}
                  className="w-full px-3 py-2 pr-10 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                  placeholder="Search and select a company..."
                  required
                />
                <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                  {selectedCompany ? (
                    <Building2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <div className="flex items-center space-x-1">
                      <Search className="h-4 w-4 text-gray-400" />
                      <ChevronDown className="h-4 w-4 text-gray-400" />
                    </div>
                  )}
                </div>

                {/* Dropdown */}
                {showCompanyDropdown && (
                  <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                    {filteredCompanies.length > 0 ? (
                      filteredCompanies.map(company => (
                        <div
                          key={company.company_id}
                          onClick={() => handleCompanySelect(company)}
                          className="px-3 py-2 hover:bg-gray-50 dark:hover:bg-gray-600 cursor-pointer border-b border-gray-100 dark:border-gray-600 last:border-b-0"
                        >
                          <div className="flex items-center space-x-3">
                            {company.logo_url ? (
                              <img
                                src={company.logo_url}
                                alt={company.name}
                                className="h-8 w-8 rounded-full object-cover"
                              />
                            ) : (
                              <div className="h-8 w-8 rounded-full bg-gray-200 dark:bg-gray-600 flex items-center justify-center">
                                <Building2 className="h-4 w-4 text-gray-500" />
                              </div>
                            )}
                            <div className="flex-1 min-w-0">
                              <div className="text-sm font-medium text-gray-900 dark:text-white truncate">
                                {company.name}
                              </div>
                              {company.niche && (
                                <div className="text-xs text-gray-500 dark:text-gray-400 truncate">
                                  {company.niche}
                                </div>
                              )}
                            </div>
                            {selectedCompany?.company_id === company.company_id && (
                              <div className="h-4 w-4 rounded-full bg-emerald-100 dark:bg-emerald-900 flex items-center justify-center">
                                <span className="text-xs text-emerald-600 dark:text-emerald-400">✓</span>
                              </div>
                            )}
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="px-3 py-2 text-sm text-gray-500 dark:text-gray-400">
                        No companies found matching "{companySearchTerm}"
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Selected company display */}
              {selectedCompany && (
                <div className="mt-2 p-2 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg">
                  <div className="flex items-center space-x-2 text-sm">
                    <Building2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    <span className="text-emerald-700 dark:text-emerald-300 font-medium">
                      Selected: {selectedCompany.name}
                    </span>
                    {selectedCompany.niche && (
                      <span className="text-emerald-600 dark:text-emerald-400">
                        ({selectedCompany.niche})
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Employment Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Employment Type
              </label>
              <select
                value={formData.employment_type}
                onChange={(e) => handleInputChange('employment_type', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
              >
                <option value="full-time">Full Time</option>
                <option value="part-time">Part Time</option>
                <option value="contract">Contract</option>
                <option value="internship">Internship</option>
              </select>
            </div>

            {/* Recruit Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Recruitment Type
              </label>
              <select
                value={formData.recruit_type}
                onChange={(e) => handleInputChange('recruit_type', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
              >
                <option value="social">Social Recruitment</option>
                <option value="campus">Campus Recruitment</option>
              </select>
            </div>

            {/* Status */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Status
              </label>
              <select
                value={formData.status}
                onChange={(e) => handleInputChange('status', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="expired">Expired</option>
              </select>
            </div>
          </div>
        </div>

        {/* Location */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-medium text-gray-900 dark:text-white mb-6">
            Location
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Location (English)
              </label>
              <input
                type="text"
                value={formData.location_eng}
                onChange={(e) => handleInputChange('location_eng', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                placeholder="e.g. Shanghai, China"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Location (Chinese)
              </label>
              <input
                type="text"
                value={formData.location_zh}
                onChange={(e) => handleInputChange('location_zh', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                placeholder="e.g. 中国上海"
              />
            </div>
          </div>
        </div>

        {/* Salary */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-medium text-gray-900 dark:text-white mb-6">
            Salary Range
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Minimum Salary (RM)
              </label>
              <input
                type="number"
                value={formData.salary_min}
                onChange={(e) => handleInputChange('salary_min', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                placeholder="e.g. 8000"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Maximum Salary (RM)
              </label>
              <input
                type="number"
                value={formData.salary_max}
                onChange={(e) => handleInputChange('salary_max', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                placeholder="e.g. 15000"
              />
            </div>
          </div>
        </div>

        {/* Work Mode */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-medium text-gray-900 dark:text-white mb-6">
            Work Mode
          </h2>
          
          <div className="space-y-3">
            {['onsite', 'remote', 'hybrid'].map(mode => (
              <label key={mode} className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData.work_mode.includes(mode)}
                  onChange={(e) => handleWorkModeChange(mode, e.target.checked)}
                  className="h-4 w-4 text-emerald-600 focus:ring-emerald-500 border-gray-300 rounded"
                />
                <span className="ml-2 text-sm text-gray-700 dark:text-gray-300 capitalize">
                  {mode}
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* Expires At */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-medium text-gray-900 dark:text-white mb-6">
            Expiration Date
          </h2>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Expires At (Optional)
            </label>
            <input
              type="datetime-local"
              value={formData.expires_at}
              onChange={(e) => handleInputChange('expires_at', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
            />
          </div>
        </div>

        {/* Job Description */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-medium text-gray-900 dark:text-white mb-6">
            Job Description
          </h2>
          
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Description (English)
              </label>
              <textarea
                value={formData.description_eng}
                onChange={(e) => handleInputChange('description_eng', e.target.value)}
                rows={6}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                placeholder="Describe the job responsibilities and what the role entails..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Description (Chinese)
              </label>
              <textarea
                value={formData.description_zh}
                onChange={(e) => handleInputChange('description_zh', e.target.value)}
                rows={6}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                placeholder="描述工作职责和角色要求..."
              />
            </div>
          </div>
        </div>

        {/* Requirements */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-medium text-gray-900 dark:text-white mb-6">
            Requirements
          </h2>
          
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Requirements (English)
              </label>
              <textarea
                value={formData.requirements_eng}
                onChange={(e) => handleInputChange('requirements_eng', e.target.value)}
                rows={6}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                placeholder="List the skills, experience, and qualifications required..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Requirements (Chinese)
              </label>
              <textarea
                value={formData.requirements_zh}
                onChange={(e) => handleInputChange('requirements_zh', e.target.value)}
                rows={6}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                placeholder="列出所需的技能、经验和资格..."
              />
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
          <div className="flex justify-end space-x-4">
            <Link
              href="/en/admin/jobs"
              className="px-6 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center px-6 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white font-medium rounded-lg transition-colors"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                  Updating...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  Update Job
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}