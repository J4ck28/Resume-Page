'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { 
  LayoutDashboard, 
  Briefcase, 
  FileText,
  Users,
  Menu,
  X,
  LogOut,
  Shield,
  ClipboardList,
  Clock,
  Building2
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface AdminSidebarProps {
  lang: string
}

interface NavItem {
  name: string
  href: string
  icon: React.ComponentType<{ className?: string }>
  description: string
  comingSoon?: boolean
}

const navigationItems: NavItem[] = [
  {
    name: 'Dashboard',
    href: '/admin',
    icon: LayoutDashboard,
    description: 'Overview and analytics'
  },
  {
    name: 'Job Management',
    href: '/admin/jobs',
    icon: Briefcase,
    description: 'Create, edit, and manage job postings'
  },
  {
    name: 'Company Management',
    href: '/admin/companies',
    icon: Building2,
    description: 'Manage company profiles and information'
  },
  {
    name: 'Application Management',
    href: '/admin/applications',
    icon: ClipboardList,
    description: 'View and manage job applications'
  },
  {
    name: 'Resume Management',
    href: '/admin/resumes',
    icon: FileText,
    description: 'View and manage user resumes'
  },
  {
    name: 'User Management',
    href: '/admin/users',
    icon: Users,
    description: 'Manage user accounts and roles',
    comingSoon: true
  }
]

export function AdminSidebar({ lang }: AdminSidebarProps) {
  const [isMobileOpen, setIsMobileOpen] = useState(false)
  const [showComingSoon, setShowComingSoon] = useState(false)
  const pathname = usePathname()
  const { user, logout } = useAuth()

  const handleLogout = async () => {
    try {
      await fetch('/api/admin/auth', { method: 'POST' })
      await logout()
    } catch (error) {
      console.error('Logout error:', error)
      await logout()
    }
  }

  const isActive = (href: string) => {
    const adminPath = pathname.replace(`/${lang}`, '')
    return adminPath === href || (href !== '/admin' && adminPath.startsWith(href))
  }

  const handleNavClick = (item: NavItem, e: React.MouseEvent) => {
    if (item.comingSoon) {
      e.preventDefault()
      setShowComingSoon(true)
      setTimeout(() => setShowComingSoon(false), 3000)
    } else {
      setIsMobileOpen(false)
    }
  }

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center h-16 px-4 border-b border-gray-200 dark:border-gray-700">
        <Shield className="h-8 w-8 text-emerald-600" />
        <span className="ml-2 text-xl font-semibold text-gray-900 dark:text-white">
          Huntier Admin
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
        {navigationItems.map((item) => {
          const href = `/${lang}${item.href}`
          const active = isActive(item.href)

          return (
            <Link
              key={item.name}
              href={item.comingSoon ? '#' : href}
              onClick={(e) => handleNavClick(item, e)}
              className={cn(
                'group flex items-start p-3 text-sm font-medium rounded-lg transition-all duration-200 relative',
                active && !item.comingSoon
                  ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                  : item.comingSoon
                  ? 'text-gray-400 dark:text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer'
                  : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white'
              )}
            >
              <item.icon
                className={cn(
                  'mt-0.5 mr-3 flex-shrink-0 h-5 w-5',
                  active && !item.comingSoon
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : item.comingSoon
                    ? 'text-gray-400 dark:text-gray-500'
                    : 'text-gray-400 group-hover:text-gray-500 dark:group-hover:text-gray-300'
                )}
              />
              <div className="flex-1">
                <div className="font-medium flex items-center">
                  {item.name}
                  {item.comingSoon && (
                    <span className="ml-2 inline-flex items-center px-1.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200">
                      <Clock className="h-3 w-3 mr-1" />
                      Soon
                    </span>
                  )}
                </div>
                <div className={cn(
                  'text-xs mt-0.5',
                  active && !item.comingSoon
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : item.comingSoon
                    ? 'text-gray-400 dark:text-gray-500'
                    : 'text-gray-500 dark:text-gray-400'
                )}>
                  {item.description}
                </div>
              </div>
            </Link>
          )
        })}
      </nav>

      {/* User info */}
      <div className="border-t border-gray-200 dark:border-gray-700 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="h-8 w-8 rounded-full bg-emerald-100 dark:bg-emerald-900 flex items-center justify-center">
              <span className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
                {user?.email?.[0]?.toUpperCase() || 'A'}
              </span>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-700 dark:text-gray-200 truncate max-w-32">
                {user?.email || user?.phone}
              </p>
              <p className="text-xs text-emerald-600 dark:text-emerald-400">
                Administrator
              </p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="p-2 rounded-lg text-gray-400 hover:text-gray-500 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            title="Logout"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <>
      {/* Mobile menu button */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <button
          onClick={() => setIsMobileOpen(true)}
          className="p-2 rounded-lg bg-white dark:bg-gray-800 shadow-lg border border-gray-200 dark:border-gray-700"
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>

      {/* Mobile sidebar overlay */}
      {isMobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40">
          <div className="fixed inset-0 bg-gray-600 bg-opacity-75" onClick={() => setIsMobileOpen(false)} />
          <div className="fixed inset-y-0 left-0 w-64 bg-white dark:bg-gray-900 shadow-xl">
            <div className="absolute top-4 right-4">
              <button
                onClick={() => setIsMobileOpen(false)}
                className="p-2 rounded-lg text-gray-400 hover:text-gray-500"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Desktop sidebar */}
      <div className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700">
        <SidebarContent />
      </div>

      {/* Coming Soon Popup */}
      {showComingSoon && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50" onClick={() => setShowComingSoon(false)} />
          <div className="relative bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 mx-4 max-w-md w-full">
            <div className="flex items-center justify-center mb-4">
              <div className="h-12 w-12 rounded-full bg-orange-100 dark:bg-orange-900 flex items-center justify-center">
                <Clock className="h-6 w-6 text-orange-600 dark:text-orange-400" />
              </div>
            </div>
            <div className="text-center">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                Coming Soon!
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                User Management functionality is currently under development and will be available in a future update.
              </p>
              <button
                onClick={() => setShowComingSoon(false)}
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 transition-colors"
              >
                Got it!
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}