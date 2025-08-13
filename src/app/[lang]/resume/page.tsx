'use client'

import { NavigationSidebar } from "@/components/ui/navigation-sidebar"
import { ResumeUpload } from "@/components/features/resume/ResumeUpload"

export default function ResumePage() {
  return (
    <NavigationSidebar>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="container mx-auto py-8 px-4 max-w-6xl">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Resume Optimizer
            </h1>
            <p className="text-gray-600 dark:text-gray-300">
              Upload, analyze, optimize, and export your resume with AI-powered suggestions
            </p>
          </div>
          
          <ResumeUpload />
        </div>
      </div>
    </NavigationSidebar>
  )
}