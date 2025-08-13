'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { ResumeUploadContent } from './ResumeUploadContent'
import type { ResumeData } from './types'


export function ResumeUpload() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [isDragOver, setIsDragOver] = useState(false)
  const [filePreviewUrl, setFilePreviewUrl] = useState<string | null>(null)
  const [showPreview, setShowPreview] = useState(false)
  const [uploadStatus, setUploadStatus] = useState<'idle'|'uploaded'|'extracting'|'extracted'|'optimizing'|'optimized'|'error'>('idle')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [optimizedResumeUrl, setOptimizedResumeUrl] = useState<string | null>(null)
  const [extractedData, setExtractedData] = useState<ResumeData | null>(null)
  const [optimizedData, setOptimizedData] = useState<ResumeData | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file && isValidFile(file)) {
      setSelectedFile(file)
      createFilePreview(file)
    }
  }

  const createFilePreview = (file: File) => {
    if (file.type === 'application/pdf') {
      const url = URL.createObjectURL(file)
      setFilePreviewUrl(url)
    } else {
      setFilePreviewUrl(null)
    }
  }

  useEffect(() => {
    return () => {
      if (filePreviewUrl) {
        URL.revokeObjectURL(filePreviewUrl)
      }
    }
  }, [filePreviewUrl])

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault()
    setIsDragOver(false)
    
    const file = event.dataTransfer.files[0]
    if (file && isValidFile(file)) {
      setSelectedFile(file)
      createFilePreview(file)
    }
  }

  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault()
    setIsDragOver(true)
  }

  const handleDragLeave = (event: React.DragEvent) => {
    event.preventDefault()
    setIsDragOver(false)
  }

  const isValidFile = (file: File) => {
    const validTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
    const maxSize = 10 * 1024 * 1024 // 10MB
    
    if (!validTypes.includes(file.type)) {
      setErrorMessage('Please select a PDF or Word document (.pdf, .doc,.docx)')
      return false
    }
    
    if (file.size > maxSize) {
      setErrorMessage('File size must be less than 10MB')
      return false
    }
    
    return true
  }

  const handleUpload = async () => {
    if (!selectedFile) return

    setErrorMessage(null)
    setUploadStatus('uploaded')

    try {
      // Simulate upload and extraction (3 seconds)
      await new Promise(resolve => setTimeout(resolve, 3000))
      setUploadStatus('extracting')
      
      // Simulate data extraction (2 seconds)
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      // Mock extracted data
      const mockData: ResumeData = {
        personalInfo: {
          name: 'John Smith',
          email: 'john.smith@email.com',
          phone: '+1-555-0123',
          address: '123 Main St, City, State 12345',
          linkedin: 'linkedin.com/in/johnsmith',
          birthDate: '1995-06-15'
        },
        summary: 'Experienced software developer with 5+ years in full-stack development, specializing in React and Node.js applications.',
        education: [
          {
            studies: 'High School Diploma',
            institution: 'Central High School',
            duration: '2011 - 2015',
            cgpa: '3.5'
          },
          {
            studies: 'Bachelor of Computer Science',
            institution: 'University of Technology',
            duration: '2015 - 2019',
            cgpa: '3.8'
          }
        ],
        experience: [
          {
            title: 'Senior Software Developer',
            company: 'Tech Solutions Inc.',
            duration: '2021 - Present',
            description: 'Led development of web applications using React, Node.js, and PostgreSQL. Managed team of 3 developers and improved system performance by 40%.'
          },
          {
            title: 'Software Developer',
            company: 'StartupXYZ',
            duration: '2019 - 2021',
            description: 'Developed and maintained multiple client projects using modern web technologies. Collaborated with design team to implement responsive UI/UX.'
          }
        ],
        skills: {
          technical: ['JavaScript', 'React', 'Node.js', 'PostgreSQL', 'Python'],
          soft: ['Leadership', 'Communication', 'Problem Solving'],
          languages: ['English (Native)', 'Spanish (Intermediate)']
        },
        certifications: ['AWS Certified Developer', 'React Professional Certificate'],
        projects: [
          {
            name: 'E-commerce Platform',
            description: 'Full-stack e-commerce solution with payment integration',
            technologies: 'React, Node.js, Stripe API, MongoDB'
          },
          {
            name: 'Task Management App',
            description: 'Real-time collaborative task management application',
            technologies: 'React, Socket.io, Express, PostgreSQL'
          }
        ],
        extracurricular: {
          activities: ['Student Government President', 'Computer Science Club Member', 'Volunteer at Local Tech Meetups'],
          achievements: ['Dean\'s List (4 semesters)', 'Outstanding Student Award 2018', 'Hackathon Winner - TechFest 2017'],
          awards: ['Academic Excellence Scholarship', 'Best Final Year Project', 'Leadership Award']
        }
      }
      
      setExtractedData(mockData)
      setUploadStatus('extracted')

    } catch (error) {
      setErrorMessage('Failed to extract resume data. Please try again.')
      setUploadStatus('error')
    }
  }

  const handleOptimize = async () => {
    if (!extractedData) return

    setUploadStatus('optimizing')
    setErrorMessage(null)

    try {
      // Simulate optimization (3 seconds)
      await new Promise(resolve => setTimeout(resolve, 3000))
      
      // Mock optimized data (enhanced version of extracted data)
      const optimizedMockData: ResumeData = {
        ...extractedData,
        summary: 'Results-driven Senior Software Developer with 5+ years of expertise in full-stack development, specializing in React, Node.js, and scalable web applications. Proven track record of leading cross-functional teams and delivering high-performance solutions that improve system efficiency by 40%+.',
        experience: extractedData.experience.map(exp => ({
          ...exp,
          description: exp.description + ' Achieved measurable results including 40% performance improvement and successful project delivery within tight deadlines.'
        })),
        skills: {
          technical: [...extractedData.skills.technical, 'TypeScript', 'Docker', 'AWS'],
          soft: [...extractedData.skills.soft, 'Team Leadership', 'Agile Methodology'],
          languages: extractedData.skills.languages
        }
      }
      
      setOptimizedData(optimizedMockData)
      setUploadStatus('optimized')

    } catch (error) {
      setErrorMessage('Failed to optimize resume. Please try again.')
      setUploadStatus('error')
    }
  }

  const handleConfirmExport = () => {
    if (!selectedFile || !optimizedData) return

    // Create optimized resume preview URL for iframe
    const optimizedUrl = URL.createObjectURL(selectedFile)
    setOptimizedResumeUrl(optimizedUrl)
  }

  const updateExtractedData = useCallback((field: string, value: any) => {
    setExtractedData(prev => {
      if (!prev) return prev
      
      const keys = field.split('.')
      const newData = { ...prev }
      let current: any = newData
      
      for (let i = 0; i < keys.length - 1; i++) {
        current = current[keys[i]]
      }
      current[keys[keys.length - 1]] = value
      
      return newData
    })
  }, [])

  const updateOptimizedData = useCallback((field: string, value: any) => {
    setOptimizedData(prev => {
      if (!prev) return prev
      
      const keys = field.split('.')
      const newData = { ...prev }
      let current: any = newData
      
      for (let i = 0; i < keys.length - 1; i++) {
        current = current[keys[i]]
      }
      current[keys[keys.length - 1]] = value
      
      return newData
    })
  }, [])

  const removeFile = () => {
    setSelectedFile(null)
    setShowPreview(false)
    setUploadStatus('idle')
    setErrorMessage(null)
    setExtractedData(null)
    setOptimizedData(null)
    if (filePreviewUrl) {
      URL.revokeObjectURL(filePreviewUrl)
      setFilePreviewUrl(null)
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
    if (optimizedResumeUrl) {
      URL.revokeObjectURL(optimizedResumeUrl)
      setOptimizedResumeUrl(null)
    }
  }

  return (
    <ResumeUploadContent
      selectedFile={selectedFile}
      setSelectedFile={setSelectedFile}
      isDragOver={isDragOver}
      setIsDragOver={setIsDragOver}
      filePreviewUrl={filePreviewUrl}
      setFilePreviewUrl={setFilePreviewUrl}
      showPreview={showPreview}
      setShowPreview={setShowPreview}
      uploadStatus={uploadStatus}
      setUploadStatus={setUploadStatus}
      errorMessage={errorMessage}
      setErrorMessage={setErrorMessage}
      optimizedResumeUrl={optimizedResumeUrl}
      setOptimizedResumeUrl={setOptimizedResumeUrl}
      extractedData={extractedData}
      setExtractedData={setExtractedData}
      optimizedData={optimizedData}
      setOptimizedData={setOptimizedData}
      fileInputRef={fileInputRef}
      handleFileSelect={handleFileSelect}
      createFilePreview={createFilePreview}
      handleDrop={handleDrop}
      handleDragOver={handleDragOver}
      handleDragLeave={handleDragLeave}
      isValidFile={isValidFile}
      handleUpload={handleUpload}
      handleOptimize={handleOptimize}
      handleConfirmExport={handleConfirmExport}
      updateExtractedData={updateExtractedData}
      updateOptimizedData={updateOptimizedData}
      removeFile={removeFile}
    />
  )
}