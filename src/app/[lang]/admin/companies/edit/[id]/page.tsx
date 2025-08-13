'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { ArrowLeft, Save, AlertCircle, Building2, Globe, MapPin, Tag, Plus, Trash2, Search, ChevronDown } from 'lucide-react'
import Link from 'next/link'

interface EditCompanyFormData {
  name: string
  website: string
  description: string
  address: string
  niche: string
  logo_url: string
  benefits: string[]
}

const NICHE_OPTIONS = [
  'Technology',
  'Finance',
  'Healthcare',
  'Education',
  'Retail',
  'Manufacturing',
  'Consulting',
  'Media & Entertainment',
  'Real Estate',
  'Automotive',
  'Food & Beverage',
  'Logistics & Transportation',
  'Telecommunications',
  'Banking',
  'Insurance',
  'Government',
  'Non-profit',
  'Energy',
  'Utilities',
  'Construction',
  'Agriculture',
  'Hospitality',
  'Tourism',
  'Sports & Recreation',
  'Arts & Culture',
  'Legal',
  'Marketing & Advertising',
  'Human Resources',
  'Research & Development',
  'Other'
]

export default function EditCompanyPage() {
  const router = useRouter()
  const params = useParams()
  const companyId = params.id as string
  
  const [loading, setLoading] = useState(false)
  const [companyLoading, setCompanyLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  
  // Niche search functionality
  const [nicheSearchTerm, setNicheSearchTerm] = useState('')
  const [showNicheDropdown, setShowNicheDropdown] = useState(false)
  const [selectedNiche, setSelectedNiche] = useState<string | null>(null)
  const nicheDropdownRef = useRef<HTMLDivElement>(null)
  
  const [formData, setFormData] = useState<EditCompanyFormData>({
    name: '',
    website: '',
    description: '',
    address: '',
    niche: '',
    logo_url: '',
    benefits: ['']
  })

  const [errors, setErrors] = useState<Record<string, string>>({})

  // Filter niches based on search term
  const filteredNiches = NICHE_OPTIONS.filter(niche =>
    niche.toLowerCase().includes(nicheSearchTerm.toLowerCase())
  )

  // Fetch company data
  useEffect(() => {
    const fetchCompany = async () => {
      try {
        setCompanyLoading(true)
        setError(null)

        const response = await fetch(`/api/admin/companies/${companyId}`, {
          credentials: 'include'
        })

        const result = await response.json()

        if (!result.success) {
          throw new Error(result.error || 'Failed to fetch company')
        }

        const company = result.data
        
        // Parse benefits array or set default
        let benefits = ['']
        if (company.benefits && Array.isArray(company.benefits)) {
          benefits = company.benefits.length > 0 ? company.benefits : ['']
        }

        setFormData({
          name: company.name || '',
          website: company.website || '',
          description: company.description || '',
          address: company.address || '',
          niche: company.niche || '',
          logo_url: company.logo_url || '',
          benefits: benefits
        })

        // Set the niche search term and selected niche
        if (company.niche) {
          setNicheSearchTerm(company.niche)
          setSelectedNiche(company.niche)
        }

      } catch (err) {
        console.error('Error fetching company:', err)
        setError(err instanceof Error ? err.message : 'Failed to fetch company')
      } finally {
        setCompanyLoading(false)
      }
    }

    if (companyId) {
      fetchCompany()
    }
  }, [companyId])

  // Handle click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (nicheDropdownRef.current && !nicheDropdownRef.current.contains(event.target as Node)) {
        setShowNicheDropdown(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  // Initialize niche search term when formData.niche changes
  useEffect(() => {
    setNicheSearchTerm(formData.niche || '')
    setSelectedNiche(formData.niche || null)
  }, [formData.niche])

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {}

    // Required fields
    if (!formData.name.trim()) {
      newErrors.name = 'Company name is required'
    }

    if (!formData.website.trim()) {
      newErrors.website = 'Website is required'
    } else {
      // Basic URL validation
      const urlPattern = /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/
      if (!urlPattern.test(formData.website)) {
        newErrors.website = 'Please enter a valid website URL'
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleInputChange = (field: keyof EditCompanyFormData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }))
    }
  }

  const handleBenefitChange = (index: number, value: string) => {
    const newBenefits = [...formData.benefits]
    newBenefits[index] = value
    setFormData(prev => ({
      ...prev,
      benefits: newBenefits
    }))
  }

  const addBenefit = () => {
    setFormData(prev => ({
      ...prev,
      benefits: [...prev.benefits, '']
    }))
  }

  const removeBenefit = (index: number) => {
    if (formData.benefits.length > 1) {
      const newBenefits = formData.benefits.filter((_, i) => i !== index)
      setFormData(prev => ({
        ...prev,
        benefits: newBenefits
      }))
    }
  }

  const handleNicheSelect = (niche: string) => {
    setSelectedNiche(niche)
    setNicheSearchTerm(niche)
    setFormData(prev => ({
      ...prev,
      niche: niche
    }))
    setShowNicheDropdown(false)
  }

  const handleNicheSearchChange = (value: string) => {
    setNicheSearchTerm(value)
    setShowNicheDropdown(true)
    setFormData(prev => ({
      ...prev,
      niche: value
    }))
    
    // Clear selection if search doesn't match selected niche
    if (selectedNiche && !selectedNiche.toLowerCase().includes(value.toLowerCase())) {
      setSelectedNiche(null)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) {
      return
    }

    setLoading(true)
    setError(null)
    setSuccess(null)

    try {
      // Filter out empty benefits
      const filteredBenefits = formData.benefits.filter(benefit => benefit.trim() !== '')
      
      // Ensure website has protocol
      let website = formData.website.trim()
      if (website && !website.startsWith('http://') && !website.startsWith('https://')) {
        website = 'https://' + website
      }

      const response = await fetch('/api/admin/companies', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify({
          companyId: parseInt(companyId),
          updates: {
            name: formData.name.trim(),
            website: website,
            description: formData.description.trim() || null,
            address: formData.address.trim() || null,
            niche: formData.niche || null,
            logo_url: formData.logo_url.trim() || null,
            benefits: filteredBenefits.length > 0 ? filteredBenefits : null
          }
        })
      })

      const result = await response.json()

      if (!result.success) {
        throw new Error(result.error || 'Failed to update company')
      }

      setSuccess('Company updated successfully!')
      
      // Redirect to companies list after a short delay
      setTimeout(() => {
        router.push('/en/admin/companies')
      }, 1500)

    } catch (err) {
      console.error('Error updating company:', err)
      setError(err instanceof Error ? err.message : 'Failed to update company')
    } finally {
      setLoading(false)
    }
  }

  if (companyLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-emerald-600 border-t-transparent"></div>
        <span className="ml-2 text-gray-600">Loading company...</span>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link
            href="/en/admin/companies"
            className="p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:text-gray-200 dark:hover:bg-gray-700 transition-all duration-200"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
              Edit Company
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Update company information
            </p>
          </div>
        </div>
      </div>

      {/* Error/Success Messages */}
      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
          <div className="flex items-center">
            <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400 mr-2" />
            <span className="text-red-600 dark:text-red-400">{error}</span>
          </div>
        </div>
      )}

      {success && (
        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
          <div className="flex items-center">
            <div className="h-5 w-5 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center mr-2">
              <span className="text-xs text-green-600 dark:text-green-400">✓</span>
            </div>
            <span className="text-green-600 dark:text-green-400">{success}</span>
          </div>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-medium text-gray-900 dark:text-white mb-6 flex items-center">
            <Building2 className="h-5 w-5 mr-2 text-emerald-600" />
            Basic Information
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Company Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Company Name *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent dark:bg-gray-700 dark:text-white ${
                  errors.name 
                    ? 'border-red-300 dark:border-red-600' 
                    : 'border-gray-300 dark:border-gray-600'
                }`}
                placeholder="Enter company name"
              />
              {errors.name && (
                <p className="text-red-600 dark:text-red-400 text-sm mt-1">{errors.name}</p>
              )}
            </div>

            {/* Website */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Website *
              </label>
              <div className="relative">
                <Globe className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  value={formData.website}
                  onChange={(e) => handleInputChange('website', e.target.value)}
                  className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent dark:bg-gray-700 dark:text-white ${
                    errors.website 
                      ? 'border-red-300 dark:border-red-600' 
                      : 'border-gray-300 dark:border-gray-600'
                  }`}
                  placeholder="https://example.com"
                />
              </div>
              {errors.website && (
                <p className="text-red-600 dark:text-red-400 text-sm mt-1">{errors.website}</p>
              )}
            </div>

            {/* Niche - Searchable Selection */}
            <div className="relative" ref={nicheDropdownRef}>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Industry/Niche
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={nicheSearchTerm}
                  onChange={(e) => handleNicheSearchChange(e.target.value)}
                  onFocus={() => setShowNicheDropdown(true)}
                  className="w-full px-3 py-2 pr-10 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                  placeholder="Search and select industry/niche..."
                />
                <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                  {selectedNiche ? (
                    <Tag className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <div className="flex items-center space-x-1">
                      <Search className="h-4 w-4 text-gray-400" />
                      <ChevronDown className="h-4 w-4 text-gray-400" />
                    </div>
                  )}
                </div>

                {/* Dropdown */}
                {showNicheDropdown && (
                  <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                    {filteredNiches.length > 0 ? (
                      filteredNiches.map(niche => (
                        <div
                          key={niche}
                          onClick={() => handleNicheSelect(niche)}
                          className="px-3 py-2 hover:bg-gray-50 dark:hover:bg-gray-600 cursor-pointer border-b border-gray-100 dark:border-gray-600 last:border-b-0"
                        >
                          <div className="flex items-center justify-between">
                            <div className="text-sm font-medium text-gray-900 dark:text-white">
                              {niche}
                            </div>
                            {selectedNiche === niche && (
                              <div className="h-4 w-4 rounded-full bg-emerald-100 dark:bg-emerald-900 flex items-center justify-center">
                                <span className="text-xs text-emerald-600 dark:text-emerald-400">✓</span>
                              </div>
                            )}
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="px-3 py-2 text-sm text-gray-500 dark:text-gray-400">
                        No industries found matching "{nicheSearchTerm}". You can still enter a custom industry.
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Selected niche display */}
              {selectedNiche && NICHE_OPTIONS.includes(selectedNiche) && (
                <div className="mt-2 p-2 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg">
                  <div className="flex items-center space-x-2 text-sm">
                    <Tag className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    <span className="text-emerald-700 dark:text-emerald-300 font-medium">
                      Selected: {selectedNiche}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Logo URL */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Logo URL
              </label>
              <input
                type="url"
                value={formData.logo_url}
                onChange={(e) => handleInputChange('logo_url', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                placeholder="https://example.com/logo.png"
              />
            </div>
          </div>

          {/* Address */}
          <div className="mt-6">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Address
            </label>
            <div className="relative">
              <MapPin className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <textarea
                value={formData.address}
                onChange={(e) => handleInputChange('address', e.target.value)}
                rows={2}
                className="w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent dark:bg-gray-700 dark:text-white resize-none"
                placeholder="Enter company address"
              />
            </div>
          </div>

          {/* Description */}
          <div className="mt-6">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent dark:bg-gray-700 dark:text-white resize-none"
              placeholder="Describe the company, its mission, and what it does..."
            />
          </div>
        </div>

        {/* Benefits Section */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-medium text-gray-900 dark:text-white flex items-center">
              <div className="h-5 w-5 rounded-full bg-emerald-100 dark:bg-emerald-900 flex items-center justify-center mr-2">
                <span className="text-xs text-emerald-600 dark:text-emerald-400">★</span>
              </div>
              Employee Benefits
            </h2>
            <button
              type="button"
              onClick={addBenefit}
              className="inline-flex items-center px-3 py-1 text-sm bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400 rounded-lg hover:bg-emerald-100 dark:hover:bg-emerald-900/30 transition-colors"
            >
              <Plus className="h-3 w-3 mr-1" />
              Add Benefit
            </button>
          </div>

          <div className="space-y-3">
            {formData.benefits.map((benefit, index) => (
              <div key={index} className="flex items-center space-x-3">
                <input
                  type="text"
                  value={benefit}
                  onChange={(e) => handleBenefitChange(index, e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                  placeholder="e.g., Health insurance, Remote work, Flexible hours"
                />
                {formData.benefits.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeBenefit(index)}
                    className="p-2 text-red-600 hover:text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end space-x-4">
          <Link
            href="/en/admin/companies"
            className="px-6 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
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
                Update Company
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}