'use client'

import { useAuth } from '@/contexts/AuthContext'
import { BarChart3, Users, Briefcase, FileText, ClipboardList, Building2 } from 'lucide-react'

export default function AdminDashboardPage() {
  const { user } = useAuth()

  const quickStats = [
    {
      name: 'Total Users',
      value: '2,431',
      change: '+12%',
      changeType: 'increase',
      icon: Users
    },
    {
      name: 'Active Jobs',
      value: '47',
      change: '+5%',
      changeType: 'increase', 
      icon: Briefcase
    },
    {
      name: 'Resumes',
      value: '1,893',
      change: '+8%',
      changeType: 'increase',
      icon: FileText
    },
    {
      name: 'Monthly Growth',
      value: '23%',
      change: '+2%',
      changeType: 'increase',
      icon: BarChart3
    }
  ]

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
        <div className="flex items-center">
          <div className="h-12 w-12 rounded-full bg-emerald-100 dark:bg-emerald-900 flex items-center justify-center">
            <span className="text-lg font-semibold text-emerald-600 dark:text-emerald-400">
              {user?.email?.[0]?.toUpperCase() || 'A'}
            </span>
          </div>
          <div className="ml-4">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Welcome back, {user?.email?.split('@')[0] || 'Admin'}!
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              Here's what's happening with your platform today.
            </p>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {quickStats.map((stat) => (
          <div key={stat.name} className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <stat.icon className="h-8 w-8 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div className="ml-4 flex-1">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400 truncate">
                  {stat.name}
                </p>
                <div className="flex items-baseline">
                  <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                    {stat.value}
                  </p>
                  <p className={`ml-2 text-sm font-medium ${
                    stat.changeType === 'increase' 
                      ? 'text-green-600 dark:text-green-400' 
                      : 'text-red-600 dark:text-red-400'
                  }`}>
                    {stat.change}
                  </p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
            Quick Actions
          </h3>
          <div className="space-y-3">
            <a
              href="/en/admin/jobs"
              className="flex items-center p-3 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              <Briefcase className="h-5 w-5 text-emerald-600 dark:text-emerald-400 mr-3" />
              <div>
                <p className="font-medium text-gray-900 dark:text-white">Manage Jobs</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Create, edit, and manage job postings</p>
              </div>
            </a>
            
            <a
              href="/en/admin/companies"
              className="flex items-center p-3 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              <Building2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400 mr-3" />
              <div>
                <p className="font-medium text-gray-900 dark:text-white">Manage Companies</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Manage company profiles and information</p>
              </div>
            </a>
            
            <a
              href="/en/admin/applications"
              className="flex items-center p-3 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              <ClipboardList className="h-5 w-5 text-emerald-600 dark:text-emerald-400 mr-3" />
              <div>
                <p className="font-medium text-gray-900 dark:text-white">Manage Applications</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">View and manage job applications</p>
              </div>
            </a>
            
            <a
              href="/en/admin/resumes"
              className="flex items-center p-3 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              <FileText className="h-5 w-5 text-emerald-600 dark:text-emerald-400 mr-3" />
              <div>
                <p className="font-medium text-gray-900 dark:text-white">Manage Resumes</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">View and manage user resumes</p>
              </div>
            </a>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
            System Status
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">Authentication</span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                Active
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">Database</span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                Connected
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">Admin Logging</span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                Enabled
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}