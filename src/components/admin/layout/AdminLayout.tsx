'use client'

import React from 'react'
import { AdminSidebar } from './AdminSidebar'
import { AdminHeader } from './AdminHeader'

interface AdminLayoutProps {
  children: React.ReactNode
  lang: string
}

export function AdminLayout({ children, lang }: AdminLayoutProps) {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <AdminSidebar lang={lang} />
      
      <div className="lg:pl-64">
        <AdminHeader lang={lang} />
        
        <main className="py-6">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 lg:pt-4">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}