import { Metadata } from 'next'
import { AdminProtectedRoute } from '@/components/auth/AdminProtectedRoute'
import { AdminLayout } from '@/components/admin/layout/AdminLayout'

export const metadata: Metadata = {
  title: 'Huntier Admin Dashboard',
  description: 'Administrative dashboard for Huntier platform management',
  robots: 'noindex, nofollow', // Don't index admin pages
}

interface AdminRootLayoutProps {
  children: React.ReactNode
  params: Promise<{
    lang: string
  }>
}

export default async function AdminRootLayout({
  children,
  params
}: AdminRootLayoutProps) {
  const { lang } = await params
  
  return (
    <AdminProtectedRoute fallbackUrl="/jobs">
      <AdminLayout lang={lang}>
        {children}
      </AdminLayout>
    </AdminProtectedRoute>
  )
}