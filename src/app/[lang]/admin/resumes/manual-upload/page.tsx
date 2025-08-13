'use client'

import { useState } from 'react'
import { Upload, User, FileText, AlertCircle, CheckCircle, Copy, Eye, Download } from 'lucide-react'
import Link from 'next/link'

interface UploadResult {
  success: boolean
  resumeId?: string
  message?: string
  error?: string
}

export default function ManualResumeUploadPage() {
  const [userId, setUserId] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [originalFileName, setOriginalFileName] = useState('')
  const [uploading, setUploading] = useState(false)
  const [result, setResult] = useState<UploadResult | null>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      setFile(selectedFile)
      setOriginalFileName(selectedFile.name)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!userId.trim()) {
      setResult({ success: false, error: 'User ID is required' })
      return
    }

    if (!file) {
      setResult({ success: false, error: 'Please select a file to upload' })
      return
    }

    if (!originalFileName.trim()) {
      setResult({ success: false, error: 'Original filename is required' })
      return
    }

    setUploading(true)
    setResult(null)

    try {
      const formData = new FormData()
      formData.append('userId', userId.trim())
      formData.append('file', file)
      formData.append('originalFileName', originalFileName.trim())

      const response = await fetch('/api/admin/resumes/manual-upload', {
        method: 'POST',
        credentials: 'include',
        body: formData
      })

      const data = await response.json()

      if (data.success) {
        setResult({
          success: true,
          resumeId: data.data?.resumeId,
          message: `Resume uploaded successfully! Resume ID: ${data.data?.resumeId}`
        })
        // Reset form
        setUserId('')
        setFile(null)
        setOriginalFileName('')
        // Reset file input
        const fileInput = document.getElementById('file-input') as HTMLInputElement
        if (fileInput) fileInput.value = ''
      } else {
        setResult({
          success: false,
          error: data.error || 'Upload failed'
        })
      }
    } catch (error) {
      console.error('Upload error:', error)
      setResult({
        success: false,
        error: 'Network error occurred'
      })
    } finally {
      setUploading(false)
    }
  }

  const copyUserId = () => {
    navigator.clipboard.writeText(userId)
  }

  const getFileSize = (file: File) => {
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    if (file.size === 0) return '0 Bytes'
    const i = parseInt(Math.floor(Math.log(file.size) / Math.log(1024)).toString())
    return Math.round(file.size / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i]
  }

  const testResumeActions = (resumeId: string) => {
    const previewUrl = `/api/admin/resumes/preview?resumeId=${resumeId}`
    const downloadUrl = `/api/admin/resumes/download?resumeId=${resumeId}`
    
    return (
      <div className="flex space-x-2 mt-3">
        <button
          onClick={() => window.open(previewUrl, '_blank')}
          className="inline-flex items-center px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-md transition-colors"
        >
          <Eye className="w-3 h-3 mr-1" />
          Test Preview
        </button>
        <a
          href={downloadUrl}
          className="inline-flex items-center px-3 py-1 bg-green-600 hover:bg-green-700 text-white text-sm rounded-md transition-colors"
        >
          <Download className="w-3 h-3 mr-1" />
          Test Download
        </a>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
            Manual Resume Upload
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Upload resumes manually for users with proper file path structure
          </p>
        </div>
        <Link
          href="/en/admin/resumes"
          className="inline-flex items-center px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white font-medium rounded-lg transition-colors"
        >
          Back to Resume Management
        </Link>
      </div>

      {/* Upload Form */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* User ID Field */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              <User className="inline w-4 h-4 mr-1" />
              User ID *
            </label>
            <div className="flex">
              <input
                type="text"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                placeholder="Paste user UUID from Supabase (e.g., 123e4567-e89b-12d3-a456-426614174000)"
                className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-l-md focus:ring-2 focus:ring-emerald-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                required
              />
              <button
                type="button"
                onClick={copyUserId}
                disabled={!userId}
                className="px-3 py-2 bg-gray-100 dark:bg-gray-600 border border-l-0 border-gray-300 dark:border-gray-600 rounded-r-md hover:bg-gray-200 dark:hover:bg-gray-500 disabled:opacity-50 disabled:cursor-not-allowed"
                title="Copy User ID"
              >
                <Copy className="w-4 h-4 text-gray-600 dark:text-gray-300" />
              </button>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Copy the user ID from your Supabase users table and paste it here
            </p>
          </div>

          {/* File Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              <FileText className="inline w-4 h-4 mr-1" />
              Resume File *
            </label>
            <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 hover:border-emerald-400 transition-colors">
              <input
                id="file-input"
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={handleFileChange}
                className="hidden"
                required
              />
              <label
                htmlFor="file-input"
                className="cursor-pointer flex flex-col items-center justify-center"
              >
                <Upload className="w-8 h-8 text-gray-400 mb-2" />
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  Click to select resume file
                </span>
                <span className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                  Supports PDF, DOC, DOCX (max 5MB)
                </span>
              </label>
            </div>
            
            {file && (
              <div className="mt-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-md">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {file.name}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {getFileSize(file)} • {file.type}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setFile(null)
                      setOriginalFileName('')
                      const fileInput = document.getElementById('file-input') as HTMLInputElement
                      if (fileInput) fileInput.value = ''
                    }}
                    className="text-red-600 hover:text-red-700 text-sm"
                  >
                    Remove
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Original Filename */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Display Filename *
            </label>
            <input
              type="text"
              value={originalFileName}
              onChange={(e) => setOriginalFileName(e.target.value)}
              placeholder="e.g., john_doe_resume.pdf"
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-emerald-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
              required
            />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              This will be the filename shown to users and admins
            </p>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={uploading || !userId || !file || !originalFileName}
              className="inline-flex items-center px-6 py-3 bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors"
            >
              {uploading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4 mr-2" />
                  Upload Resume
                </>
              )}
            </button>
          </div>
        </form>

        {/* Result Message */}
        {result && (
          <div className={`mt-6 p-4 rounded-md ${
            result.success 
              ? 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800' 
              : 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800'
          }`}>
            <div className="flex items-start">
              {result.success ? (
                <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400 mt-0.5 mr-3 flex-shrink-0" />
              ) : (
                <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400 mt-0.5 mr-3 flex-shrink-0" />
              )}
              <div className="flex-1">
                <p className={`text-sm font-medium ${
                  result.success 
                    ? 'text-green-800 dark:text-green-200' 
                    : 'text-red-800 dark:text-red-200'
                }`}>
                  {result.success ? 'Success!' : 'Error'}
                </p>
                <p className={`text-sm mt-1 ${
                  result.success 
                    ? 'text-green-700 dark:text-green-300' 
                    : 'text-red-700 dark:text-red-300'
                }`}>
                  {result.message || result.error}
                </p>
                
                {result.success && result.resumeId && (
                  <div className="mt-3">
                    <p className="text-xs text-green-600 dark:text-green-400 mb-2">
                      Test the uploaded resume:
                    </p>
                    {testResumeActions(result.resumeId)}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Instructions */}
      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-6">
        <h3 className="text-lg font-medium text-blue-900 dark:text-blue-100 mb-3">
          How to Use This Tool
        </h3>
        <ol className="list-decimal list-inside space-y-2 text-sm text-blue-800 dark:text-blue-200">
          <li>Go to your Supabase Dashboard → Table Editor → users table</li>
          <li>Find the user you want to upload a resume for</li>
          <li>Copy their UUID from the 'id' column</li>
          <li>Paste the UUID in the "User ID" field above</li>
          <li>Select the resume file (PDF, DOC, or DOCX)</li>
          <li>Enter a display filename (or keep the auto-filled one)</li>
          <li>Click "Upload Resume"</li>
          <li>Test the preview and download links to confirm it works</li>
        </ol>
        <div className="mt-4 p-3 bg-blue-100 dark:bg-blue-800/30 rounded-md">
          <p className="text-xs text-blue-700 dark:text-blue-300">
            <strong>Note:</strong> This tool automatically creates the correct file path structure 
            ({`{user_id}/original/{filename}`}) that's expected by the preview and download APIs.
          </p>
        </div>
      </div>
    </div>
  )
}