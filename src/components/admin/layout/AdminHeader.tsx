'use client'

import React from 'react'
import { usePathname } from 'next/navigation'

interface AdminHeaderProps {
  lang: string
}

const pageTitle: Record<string, string> = {
  '/admin': 'Dashboard',
  '/admin/jobs': 'Job Management',
  '/admin/companies': 'Company Management',
  '/admin/applications': 'Application Management',
  '/admin/resumes': 'Resume Management',
  '/admin/resumes/manual-upload': 'Manual Resume Upload',
  '/admin/users': 'User Management'
}

export function AdminHeader({ lang }: AdminHeaderProps) {
  const pathname = usePathname()
  const adminPath = pathname.replace(`/${lang}`, '')
  const currentTitle = pageTitle[adminPath] || 'Admin'

  return (
    <header className="bg-white dark:bg-gray-900 shadow-sm border-b border-gray-200 dark:border-gray-700 lg:ml-64">
      <div className="px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
              {currentTitle}
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Manage your platform content and settings
            </p>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="text-sm text-gray-500 dark:text-gray-400">
              {new Date().toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}