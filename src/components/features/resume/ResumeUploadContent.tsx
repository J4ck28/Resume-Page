'use client'

import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Upload, FileText, X, Eye, EyeOff, Loader2, CheckCircle, AlertCircle, Download, Sparkles, RefreshCw } from 'lucide-react'
import { ResumeDataForm } from './ResumeDataForm'
import type { ResumeData } from './types'

interface ResumeUploadContentProps {
  selectedFile: File | null
  setSelectedFile: (file: File | null) => void
  isDragOver: boolean
  setIsDragOver: (isDragOver: boolean) => void
  filePreviewUrl: string | null
  setFilePreviewUrl: (url: string | null) => void
  showPreview: boolean
  setShowPreview: (show: boolean) => void
  uploadStatus: 'idle'|'uploaded'|'extracting'|'extracted'|'optimizing'|'optimized'|'error'
  setUploadStatus: (status: 'idle'|'uploaded'|'extracting'|'extracted'|'optimizing'|'optimized'|'error') => void
  errorMessage: string | null
  setErrorMessage: (message: string | null) => void
  optimizedResumeUrl: string | null
  setOptimizedResumeUrl: (url: string | null) => void
  extractedData: ResumeData | null
  setExtractedData: (data: ResumeData | null) => void
  optimizedData: ResumeData | null
  setOptimizedData: (data: ResumeData | null) => void
  fileInputRef: React.RefObject<HTMLInputElement | null>
  handleFileSelect: (event: React.ChangeEvent<HTMLInputElement>) => void
  createFilePreview: (file: File) => void
  handleDrop: (event: React.DragEvent) => void
  handleDragOver: (event: React.DragEvent) => void
  handleDragLeave: (event: React.DragEvent) => void
  isValidFile: (file: File) => boolean
  handleUpload: () => Promise<void>
  handleOptimize: () => Promise<void>
  handleConfirmExport: () => void
  updateExtractedData: (field: string, value: any) => void
  updateOptimizedData: (field: string, value: any) => void
  removeFile: () => void
}

export function ResumeUploadContent({
  selectedFile,
  isDragOver,
  filePreviewUrl,
  showPreview,
  setShowPreview,
  uploadStatus,
  errorMessage,
  optimizedResumeUrl,
  extractedData,
  optimizedData,
  fileInputRef,
  handleFileSelect,
  handleDrop,
  handleDragOver,
  handleDragLeave,
  handleUpload,
  handleOptimize,
  handleConfirmExport,
  updateExtractedData,
  updateOptimizedData,
  removeFile
}: ResumeUploadContentProps) {
  
  return (
    <Card className="p-6 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
          Upload Your Resume
        </h2>
        <p className="text-gray-600 dark:text-gray-300">
          Upload your resume in PDF or Word format to get started
        </p>
      </div>

      {!selectedFile ? (
        <div
          className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
            isDragOver
              ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20'
              : 'border-gray-300 dark:border-gray-600 hover:border-emerald-400 dark:hover:border-emerald-500'
          }`}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
        >
          <Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <p className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            Drop your resume here
          </p>
          <p className="text-gray-600 dark:text-gray-300 mb-4">
            or click to browse files
          </p>
          <Button
            onClick={() => fileInputRef.current?.click()}
            className="bg-emerald-600 hover:bg-emerald-700 text-white"
          >
            Choose File
          </Button>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-4">
            Supported formats: PDF, DOC, DOCX (Max 10MB)
          </p>
          
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            accept=".pdf,.doc,.docx"
            onChange={handleFileSelect}
          />
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <div className="flex items-center space-x-3">
              <FileText className="h-8 w-8 text-emerald-600" />
              <div>
                <p className="font-medium text-gray-900 dark:text-white">
                  {selectedFile.name}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowPreview(!showPreview)}
                className="text-emerald-600 hover:text-emerald-700 transition-all duration-200"
              >
                {showPreview ? (
                  <EyeOff className="h-4 w-4 transition-transform duration-200" />
                ) : (
                  <Eye className="h-4 w-4 transition-transform duration-200" />
                )}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={removeFile}
                className="text-gray-500 hover:text-red-500"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {showPreview && (
            <div className="animate-in slide-in-from-top-2 duration-300">
              {filePreviewUrl ? (
                <Card className="p-4 bg-gray-50 dark:bg-gray-700">
                  <div className="mb-2">
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Document Preview:
                    </p>
                  </div>
                  <div className="border rounded-lg overflow-hidden bg-white dark:bg-gray-800">
                    <iframe src={filePreviewUrl} className="w-full h-[600px]" title="Resume Preview"/>
                  </div>
                </Card>
              ) : (
                <Card className="p-4 bg-gray-50 dark:bg-gray-700">
                  <div className="flex items-center justify-center py-12 text-gray-500 dark:text-gray-400">
                    <div className="text-center">
                      <FileText className="h-16 w-16 mx-auto mb-4" />
                      <p className="text-lg font-medium mb-2">Document Preview</p>
                      <p className="text-sm">
                        Preview not available for Word documents.<br />
                        Upload to see analysis results.
                      </p>
                    </div>
                  </div>
                </Card>
              )}
            </div>
          )}

          <Button
            onClick={handleUpload}
            disabled={uploadStatus === 'uploaded' || uploadStatus === 'extracting'}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {uploadStatus === 'uploaded' && (
              <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Uploading...</>
            )}
            {uploadStatus === 'extracting' && (
              <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Extracting Data...</>
            )}
            {(uploadStatus === 'idle' || uploadStatus === 'error') && 'Upload Resume'}
            {uploadStatus === 'extracted' && 'Upload Again'}
            {(uploadStatus === 'optimizing' || uploadStatus === 'optimized') && 'Upload Again'}
          </Button>
        </div>
      )}
      
      {/* Error Message */}
      {errorMessage && (
        <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 rounded-lg">
          <div className="flex items-center space-x-2">
            <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
            <p className="text-sm text-red-700 dark:text-red-300">{errorMessage}</p>
          </div>
        </div>
      )}

      {/* Upload Success Message */}
      {uploadStatus === 'extracted' && (
        <div className="mt-4 p-3 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-700 rounded-lg">
          <div className="flex items-center space-x-2">
            <CheckCircle className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <p className="text-sm text-emerald-700 dark:text-emerald-300">
              Resume uploaded successfully! Data extracted and ready for review.
            </p>
          </div>
        </div>
      )}

      {/* Loading Messages */}
      {(uploadStatus === 'uploaded' || uploadStatus === 'extracting') && (
        <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-lg">
          <div className="flex items-center space-x-3">
            <Loader2 className="h-5 w-5 text-blue-600 dark:text-blue-400 animate-spin" />
            <div>
              <p className="text-sm font-medium text-blue-800 dark:text-blue-200">
                {uploadStatus === 'uploaded' && 'Uploading your resume...'}
                {uploadStatus === 'extracting' && 'Extracting resume data...'}
              </p>
              <p className="text-xs text-blue-600 dark:text-blue-300 mt-1">
                This may take a few moments
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Optimization Loading */}
      {uploadStatus === 'optimizing' && (
        <div className="mt-4 p-4 bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-700 rounded-lg">
          <div className="flex items-center space-x-3">
            <Loader2 className="h-5 w-5 text-purple-600 dark:text-purple-400 animate-spin" />
            <div>
              <p className="text-sm font-medium text-purple-800 dark:text-purple-200">
                Optimizing your resume with AI...
              </p>
              <p className="text-xs text-purple-600 dark:text-purple-300 mt-1">
                Enhancing content and improving ATS compatibility
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Optimization Success Message */}
      {uploadStatus === 'optimized' && (
        <div className="mt-4 p-3 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-700 rounded-lg">
          <div className="flex items-center space-x-2">
            <CheckCircle className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <p className="text-sm text-emerald-700 dark:text-emerald-300">
              Resume optimization completed successfully!
            </p>
          </div>
        </div>
      )}

      {/* Extracted Data Form */}
      {uploadStatus === 'extracted' && extractedData && (
        <div className="mt-6 space-y-4">
          <ResumeDataForm 
            data={extractedData} 
            updateData={updateExtractedData}
            isOptimized={false}
          />
          
          <div className="flex justify-center">
            <Button
              onClick={handleOptimize}
              className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-3 rounded-xl font-medium shadow-lg hover:shadow-xl transition-all duration-300 flex items-center space-x-2"
            >
              <Sparkles className="h-5 w-5" />
              <span>Optimize Resume</span>
            </Button>
          </div>
        </div>
      )}

      {/* Optimized Data Form */}
      {uploadStatus === 'optimized' && optimizedData && (
        <div className="mt-6 space-y-4">
          <ResumeDataForm 
            data={optimizedData} 
            updateData={updateOptimizedData}
            isOptimized={true}
          />
          
          <div className="flex justify-center space-x-4">
            <Button
              onClick={handleOptimize}
              variant="outline"
              className="border-purple-200 text-purple-600 hover:bg-purple-50 hover:border-purple-300 hover:text-purple-700 px-6 py-2 rounded-xl font-medium flex items-center space-x-2 transition-all duration-200"
            >
              <RefreshCw className="h-4 w-4" />
              <span className="transition-opacity duration-200">Re-optimize</span>
            </Button>
            
            <Button
              onClick={handleConfirmExport}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-3 rounded-xl font-medium shadow-lg hover:shadow-xl transition-all duration-300 flex items-center space-x-2"
            >
              <Download className="h-5 w-5" />
              <span>Confirm & Export</span>
            </Button>
          </div>
        </div>
      )}

      {/* Final PDF Preview */}
      {optimizedResumeUrl && (
        <div className="mt-6">
          <Card className="p-6 bg-gradient-to-r from-emerald-50 to-blue-50 dark:from-emerald-900/20 dark:to-blue-900/20 border border-emerald-200 dark:border-emerald-700">
            <div className="mb-4">
              <h3 className="text-xl font-semibold text-emerald-700 dark:text-emerald-300 mb-2 flex items-center">
                <Sparkles className="h-5 w-5 mr-2" />
                <CheckCircle className="h-5 w-5 mr-2" />
                Final Optimized Resume Preview
              </h3>
              <p className="text-gray-600 dark:text-gray-300 text-sm">
                Your optimized resume is ready for download and use.
              </p>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-600 overflow-hidden">
              <div className="bg-gray-50 dark:bg-gray-700 px-4 py-2 border-b border-gray-200 dark:border-gray-600">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Optimized Resume Preview
                  </span>
                  <div className="flex items-center space-x-2">
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => {
                        const link = document.createElement('a')
                        link.href = optimizedResumeUrl
                        link.download = `${selectedFile?.name.replace(/\.[^/.]+$/,'')}_optimized.pdf`
                        link.click()
                      }}
                      className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 text-xs"
                    >
                      <Download className="h-3 w-3 mr-1" />
                      Download PDF
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => {
                        const link = document.createElement('a')
                        link.href = optimizedResumeUrl
                        link.download = `${selectedFile?.name.replace(/\.[^/.]+$/,'')}_optimized.docx`
                        link.click()
                      }}
                      className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-900/20 text-xs"
                    >
                      <Download className="h-3 w-3 mr-1" />
                      Export DOCX
                    </Button>
                  </div>
                </div>
              </div>

              <div className="relative">
                <iframe src={optimizedResumeUrl} className="w-full h-[600px]" title="Optimized Resume Preview"/>
                <div className="absolute top-2 right-2 bg-emerald-100 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200 px-2 py-1 rounded-full text-xs font-medium">
                  ✨ Optimized
                </div>
              </div>
            </div>
          </Card>
        </div>
      )}
    </Card>
  )
}