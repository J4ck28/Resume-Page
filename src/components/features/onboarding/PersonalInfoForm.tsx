'use client'

import { useState, useEffect, useRef } from 'react'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { User, AlertCircle, Search, ChevronDown, GraduationCap } from 'lucide-react'

export interface PersonalInfo {
  firstName: string
  lastName: string
  dateOfBirth: string
  nationality: string
  phone: string
  email: string
  education: string
  major: string
}

interface PersonalInfoFormProps {
  personalInfo: PersonalInfo
  onUpdate: (field: keyof PersonalInfo, value: string) => void
  user?: {
    email?: string | null
    phone?: string | null
  }
  lang?: string
  emailError?: string | null
}

// Common academic majors/fields of study
const MAJOR_OPTIONS = [
  'Computer Science',
  'Business Administration',
  'Engineering',
  'Medicine',
  'Law',
  'Psychology',
  'Biology',
  'Chemistry',
  'Physics',
  'Mathematics',
  'Economics',
  'Finance',
  'Accounting',
  'Marketing',
  'Management',
  'English Literature',
  'History',
  'Political Science',
  'Sociology',
  'Communications',
  'Art',
  'Design',
  'Architecture',
  'Nursing',
  'Education',
  'Philosophy',
  'Journalism',
  'International Relations',
  'Environmental Science',
  'Information Technology',
  'Data Science',
  'Artificial Intelligence',
  'Mechanical Engineering',
  'Electrical Engineering',
  'Civil Engineering',
  'Chemical Engineering',
  'Biomedical Engineering',
  'Software Engineering',
  'Cybersecurity',
  'Digital Marketing',
  'Human Resources',
  'Public Administration',
  'Social Work',
  'Anthropology',
  'Geography',
  'Linguistics',
  'Music',
  'Theater Arts',
  'Film Studies',
  'Other'
]

export default function PersonalInfoForm({ personalInfo, onUpdate, user, emailError }: PersonalInfoFormProps) {
  const [emailTouched, setEmailTouched] = useState(false)
  
  // Major search functionality
  const [majorSearchTerm, setMajorSearchTerm] = useState(personalInfo.major || '')
  const [showMajorDropdown, setShowMajorDropdown] = useState(false)
  const [selectedMajor, setSelectedMajor] = useState<string | null>(personalInfo.major || null)
  const majorDropdownRef = useRef<HTMLDivElement>(null)
  
  // Email validation function
  const isValidEmail = (email: string): boolean => {
    if (!email) return true // Empty is valid (not required if phone provided)
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }
  
  const hasEmailError = emailTouched && personalInfo.email && !isValidEmail(personalInfo.email)
  
  // Filter majors based on search term
  const filteredMajors = MAJOR_OPTIONS.filter(major =>
    major.toLowerCase().includes(majorSearchTerm.toLowerCase())
  )
  
  // Handle click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (majorDropdownRef.current && !majorDropdownRef.current.contains(event.target as Node)) {
        setShowMajorDropdown(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])
  
  // Initialize major search term when personalInfo.major changes
  useEffect(() => {
    setMajorSearchTerm(personalInfo.major || '')
    setSelectedMajor(personalInfo.major || null)
  }, [personalInfo.major])
  
  const handleMajorSelect = (major: string) => {
    setSelectedMajor(major)
    setMajorSearchTerm(major)
    onUpdate('major', major)
    setShowMajorDropdown(false)
  }

  const handleMajorSearchChange = (value: string) => {
    setMajorSearchTerm(value)
    setShowMajorDropdown(true)
    onUpdate('major', value)
    
    // Clear selection if search doesn't match selected major
    if (selectedMajor && !selectedMajor.toLowerCase().includes(value.toLowerCase())) {
      setSelectedMajor(null)
    }
  }
  return (
    <Card className="p-6 mb-6 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border border-emerald-100/50 dark:border-emerald-800/50 shadow-xl">
      <div className="text-center mb-6">
        <div className="relative inline-block mb-4">
          <div className="absolute -inset-3 bg-emerald-500/10 rounded-full blur-lg"></div>
          <User className="relative h-12 w-12 text-emerald-500 dark:text-emerald-400" />
        </div>
        <h2 className="text-xl font-bold text-emerald-700 dark:text-emerald-300 mb-2">Personal Information</h2>
        <p className="text-sm text-muted-foreground">Please fill in your details to create your profile</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1">
          <Label htmlFor="firstName" className="text-sm font-medium text-gray-700 dark:text-gray-300">First Name *</Label>
          <Input
            id="firstName"
            value={personalInfo.firstName}
            onChange={(e) => onUpdate('firstName', e.target.value)}
            placeholder="Enter your first name"
            className="border border-emerald-200 dark:border-emerald-800 focus:border-emerald-400 dark:focus:border-emerald-600 rounded-xl bg-emerald-50/30 dark:bg-emerald-900/10 backdrop-blur-sm transition-all duration-300 focus:shadow-md focus:shadow-emerald-500/10"
          />
        </div>
        
        <div className="space-y-1">
          <Label htmlFor="lastName" className="text-sm font-medium text-gray-700 dark:text-gray-300">Last Name *</Label>
          <Input
            id="lastName"
            value={personalInfo.lastName}
            onChange={(e) => onUpdate('lastName', e.target.value)}
            placeholder="Enter your last name"
            className="border border-emerald-200 dark:border-emerald-800 focus:border-emerald-400 dark:focus:border-emerald-600 rounded-xl bg-emerald-50/30 dark:bg-emerald-900/10 backdrop-blur-sm transition-all duration-300 focus:shadow-md focus:shadow-emerald-500/10"
          />
        </div>
        
        <div className="space-y-1">
          <Label htmlFor="dateOfBirth" className="text-sm font-medium text-gray-700 dark:text-gray-300">Date of Birth *</Label>
          <Input
            id="dateOfBirth"
            type="date"
            value={personalInfo.dateOfBirth}
            onChange={(e) => onUpdate('dateOfBirth', e.target.value)}
            className="border border-emerald-200 dark:border-emerald-800 focus:border-emerald-400 dark:focus:border-emerald-600 rounded-xl bg-emerald-50/30 dark:bg-emerald-900/10 backdrop-blur-sm transition-all duration-300 focus:shadow-md focus:shadow-emerald-500/10"
          />
        </div>
        
        <div className="space-y-1">
          <Label htmlFor="nationality" className="text-sm font-medium text-gray-700 dark:text-gray-300">Nationality *</Label>
          <Input
            id="nationality"
            value={personalInfo.nationality}
            onChange={(e) => onUpdate('nationality', e.target.value)}
            placeholder="Enter your nationality"
            className="border border-emerald-200 dark:border-emerald-800 focus:border-emerald-400 dark:focus:border-emerald-600 rounded-xl bg-emerald-50/30 dark:bg-emerald-900/10 backdrop-blur-sm transition-all duration-300 focus:shadow-md focus:shadow-emerald-500/10"
          />
        </div>
        
        <div className="space-y-1">
          <Label htmlFor="phone" className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Phone Number * {user?.phone && <span className="text-emerald-600 text-xs">(verified)</span>}
          </Label>
          <Input
            id="phone"
            type="tel"
            value={user?.phone || personalInfo.phone}
            onChange={(e) => !user?.phone && onUpdate('phone', e.target.value)}
            placeholder={user?.phone ? "Verified during signup" : "Enter your phone number"}
            disabled={!!user?.phone}
            className={`border border-emerald-200 dark:border-emerald-800 focus:border-emerald-400 dark:focus:border-emerald-600 rounded-xl backdrop-blur-sm transition-all duration-300 focus:shadow-md focus:shadow-emerald-500/10 ${
              user?.phone 
                ? 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 cursor-not-allowed' 
                : 'bg-emerald-50/30 dark:bg-emerald-900/10'
            }`}
          />
        </div>
        
        <div className="space-y-1">
          <Label htmlFor="email" className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Email * {user?.email && <span className="text-emerald-600 text-xs">(verified)</span>}
            {hasEmailError && <span className="text-red-500 text-xs ml-2">Invalid email format</span>}
          </Label>
          <div className="relative">
            <Input
              id="email"
              type="email"
              value={user?.email || personalInfo.email}
              onChange={(e) => {
                if (!user?.email) {
                  onUpdate('email', e.target.value)
                  if (!emailTouched) setEmailTouched(true)
                }
              }}
              onBlur={() => setEmailTouched(true)}
              placeholder={user?.email ? "Verified during signup" : "Enter your email"}
              disabled={!!user?.email}
              className={`border rounded-xl backdrop-blur-sm transition-all duration-300 focus:shadow-md focus:shadow-emerald-500/10 ${
                user?.email 
                  ? 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 cursor-not-allowed border-emerald-200 dark:border-emerald-800 focus:border-emerald-400 dark:focus:border-emerald-600' 
                  : hasEmailError
                    ? 'bg-red-50/30 dark:bg-red-900/10 border-red-300 dark:border-red-700 focus:border-red-400 dark:focus:border-red-600'
                    : 'bg-emerald-50/30 dark:bg-emerald-900/10 border-emerald-200 dark:border-emerald-800 focus:border-emerald-400 dark:focus:border-emerald-600'
              }`}
            />
            {hasEmailError && (
              <AlertCircle className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-red-500" />
            )}
          </div>
          {hasEmailError && (
            <p className="text-xs text-red-500 mt-1">Please enter a valid email address</p>
          )}
        </div>
        
        <div className="space-y-1">
          <Label htmlFor="education" className="text-sm font-medium text-gray-700 dark:text-gray-300">Highest Education Degree *</Label>
          <Select value={personalInfo.education} onValueChange={(value) => onUpdate('education', value)}>
            <SelectTrigger className="border border-emerald-200 dark:border-emerald-800 focus:border-emerald-400 dark:focus:border-emerald-600 rounded-xl bg-emerald-50/30 dark:bg-emerald-900/10 backdrop-blur-sm transition-all duration-300 focus:shadow-md focus:shadow-emerald-500/10">
              <SelectValue placeholder="Select your highest education degree" />
            </SelectTrigger>
            <SelectContent className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-md border border-emerald-100 dark:border-emerald-800/50 rounded-xl">
              <SelectItem value="High-school" className="hover:bg-emerald-50 dark:hover:bg-emerald-900/20">High School</SelectItem>
              <SelectItem value="Associate" className="hover:bg-emerald-50 dark:hover:bg-emerald-900/20">Associate Degree</SelectItem>
              <SelectItem value="Bachelor" className="hover:bg-emerald-50 dark:hover:bg-emerald-900/20">Bachelor's Degree</SelectItem>
              <SelectItem value="Master" className="hover:bg-emerald-50 dark:hover:bg-emerald-900/20">Master's Degree</SelectItem>
              <SelectItem value="PhD" className="hover:bg-emerald-50 dark:hover:bg-emerald-900/20">PhD</SelectItem>
              <SelectItem value="Other" className="hover:bg-emerald-50 dark:hover:bg-emerald-900/20">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        {/* Major/Field of Study - Searchable Selection */}
        <div className="relative" ref={majorDropdownRef}>
          <Label htmlFor="major" className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
            Major/Field of Study *
          </Label>
          <div className="relative">
            <input
              type="text"
              value={majorSearchTerm}
              onChange={(e) => handleMajorSearchChange(e.target.value)}
              onFocus={() => setShowMajorDropdown(true)}
              className="w-full px-3 py-2 pr-10 border border-emerald-200 dark:border-emerald-800 focus:border-emerald-400 dark:focus:border-emerald-600 rounded-xl bg-emerald-50/30 dark:bg-emerald-900/10 backdrop-blur-sm transition-all duration-300 focus:shadow-md focus:shadow-emerald-500/10"
              placeholder="Search and select your major..."
              required
            />
            <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
              {selectedMajor ? (
                <GraduationCap className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <div className="flex items-center space-x-1">
                  <Search className="h-4 w-4 text-gray-400" />
                  <ChevronDown className="h-4 w-4 text-gray-400" />
                </div>
              )}
            </div>

            {/* Dropdown */}
            {showMajorDropdown && (
              <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-700 border border-emerald-100 dark:border-emerald-800/50 rounded-xl shadow-lg max-h-60 overflow-y-auto">
                {filteredMajors.length > 0 ? (
                  filteredMajors.map(major => (
                    <div
                      key={major}
                      onClick={() => handleMajorSelect(major)}
                      className="px-3 py-2 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 cursor-pointer border-b border-emerald-50 dark:border-emerald-800/30 last:border-b-0"
                    >
                      <div className="flex items-center justify-between">
                        <div className="text-sm font-medium text-gray-900 dark:text-white">
                          {major}
                        </div>
                        {selectedMajor === major && (
                          <div className="h-4 w-4 rounded-full bg-emerald-100 dark:bg-emerald-900 flex items-center justify-center">
                            <span className="text-xs text-emerald-600 dark:text-emerald-400">✓</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="px-3 py-2 text-sm text-gray-500 dark:text-gray-400">
                    No majors found matching "{majorSearchTerm}". You can still enter a custom major.
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Selected major display */}
          {selectedMajor && MAJOR_OPTIONS.includes(selectedMajor) && (
            <div className="mt-2 p-2 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-xl">
              <div className="flex items-center space-x-2 text-sm">
                <GraduationCap className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                <span className="text-emerald-700 dark:text-emerald-300 font-medium">
                  Selected: {selectedMajor}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </Card>
  )
}