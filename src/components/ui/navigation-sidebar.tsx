'use client';

import React, { useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { 
  Compass, 
  FileText, 
  MessageSquare, 
  Trophy, 
  User,
  Menu,
  X,
  Sun,
  Moon
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { getDictionary } from '@/lib/dictionary';
import { ComingSoonModal } from '@/components/ui/coming-soon-modal';
import { AuthFloatingCard } from '@/components/ui/auth-floating-card';
import { useAuth } from '@/hooks/useAuth';
import { useTheme } from 'next-themes';

interface NavigationItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  href?: string;
  isActive?: boolean;
  isComingSoon?: boolean;
}

interface NavigationSidebarProps {
  children?: React.ReactNode;
  params?: { lang: string };
  isMobileMenuOpen?: boolean;
  onToggleMobileMenu?: () => void;
}

const NavigationSidebar = ({ children, params, isMobileMenuOpen = false, onToggleMobileMenu }: NavigationSidebarProps) => {
  const pathname = usePathname();
  const { user, profile, isAuthenticated, logout, login } = useAuth();
  const { theme, setTheme } = useTheme();
  const [isComingSoonModalOpen, setIsComingSoonModalOpen] = useState(false);
  const [selectedFeature, setSelectedFeature] = useState('');
  const [isAuthCardOpen, setIsAuthCardOpen] = useState(false);
  
  // Extract language from pathname (default to 'en')
  const currentLang = pathname.startsWith('/zh') ? 'zh' : 'en';
  const dictionary = getDictionary(currentLang);
  
  const navigationItems: NavigationItem[] = [
    {
      id: 'profile',
      label: dictionary?.navigation?.profile || 'Profile',
      icon: User,
      href: isAuthenticated ? `/${currentLang}/profile` : `/${currentLang}/login`,
      isActive: pathname.includes('/profile')
    },
    {
      id: 'jobs',
      label: dictionary?.navigation?.jobs || 'Jobs',
      icon: Compass,
      href: `/${currentLang}/jobs`,
      isActive: pathname.includes('/jobs')
    },
    {
      id: 'resume',
      label: dictionary?.navigation?.resume || 'Resume',
      icon: FileText,
      href: `/${currentLang}/resume`,
      isActive: pathname.includes('resume')
    },
    {
      id: 'interviews',
      label: dictionary?.navigation?.interviews || 'Interviews',
      icon: MessageSquare,
      isComingSoon: true,
      isActive: false
    },
    {
      id: 'points',
      label: dictionary?.navigation?.points || 'Points',
      icon: Trophy,
      isComingSoon: true,
      isActive: false
    }
  ];


  const handleComingSoonClick = (featureName: string) => {
    setSelectedFeature(featureName);
    setIsComingSoonModalOpen(true);
  };

  const handleAuthClick = () => {
    setIsAuthCardOpen(true);
  };

  const handleLogin = async (email: string, password: string) => {
    // Use the login function from auth context
    if (login) {
      await login(email, password);
    }
  };

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  return (
    <div className="flex min-h-screen">
      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-[75] bg-black/50" onClick={onToggleMobileMenu} />
      )}

      {/* Navigation Sidebar */}
      <div className={cn(
        "w-20 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 flex flex-col fixed top-0 left-0 h-screen z-[80] transition-transform duration-300",
        "lg:translate-x-0", // Always visible on desktop
        isMobileMenuOpen ? "translate-x-0" : "-translate-x-full" // Slide in/out on mobile
      )}>
        {/* Company Logo / Auth Button */}
        <div className="flex items-center justify-center py-6">
          <button
            onClick={handleAuthClick}
            className={cn(
              "w-12 h-12 rounded-lg flex items-center justify-center transition-all duration-200 relative group",
              isAuthenticated 
                ? "bg-emerald-600 hover:bg-emerald-700" 
                : "bg-gray-600 hover:bg-gray-500"
            )}
            title={isAuthenticated ? 'Click to logout' : 'Click to login'}
          >
            {isAuthenticated ? (
              <span className="text-white font-bold text-lg">
                {(profile?.firstName && profile.firstName.charAt(0)) || (user?.email && user.email.charAt(0)) || 'U'}
              </span>
            ) : (
              <span className="text-whit    e font-bold text-lg">H</span>
            )}
            {/* Status indicator */}
            <div className={cn(
              "absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-gray-900",
              isAuthenticated ? "bg-green-500" : "bg-gray-400"
            )} />
          </button>
        </div>
        
        {/* Navigation Items */}
        <div className="flex-1 flex flex-col items-center space-y-6">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            
            if (item.isComingSoon) {
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    handleComingSoonClick(item.label);
                    if (onToggleMobileMenu) onToggleMobileMenu();
                  }}
                  className={cn(
                    "flex flex-col items-center justify-center w-16 h-16 rounded-lg transition-all duration-200 group",
                    "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 relative"
                  )}
                >
                  <Icon className="h-6 w-6 mb-1" />
                  <span className="text-xs font-medium">{item.label}</span>
                </button>
              );
            }
            
            return (
              <Link
                key={item.id}
                href={item.href!}
                className={cn(
                  "flex flex-col items-center justify-center w-16 h-16 rounded-lg transition-all duration-200 group",
                  "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800",
                  item.isActive && "bg-gray-200 dark:bg-gray-800 text-gray-900 dark:text-white"
                )}
                onClick={() => {
                  if (onToggleMobileMenu) onToggleMobileMenu();
                }}
              >
                <Icon className="h-6 w-6 mb-1" />
                <span className="text-xs font-medium">{item.label}</span> 
              </Link>
            );
          })}
        </div>

        {/* Theme Toggle Button */}
        <div className="pb-6">
          <button
            onClick={toggleTheme}
            className={cn(
              "flex flex-col items-center justify-center w-16 h-16 rounded-lg transition-all duration-200 group",
              "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800"
            )}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            <Sun className="h-5 w-5 mb-1 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-5 w-5 mb-1 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            <span className="text-xs font-medium">Theme</span>
          </button>
        </div>

      </div>
      
      {/* Main Content */}
      <div className="flex-1 lg:ml-20">
        {children}
      </div>
      
      {/* Coming Soon Modal */}
      <ComingSoonModal
        isOpen={isComingSoonModalOpen}
        onClose={() => setIsComingSoonModalOpen(false)}
        featureName={selectedFeature}
        dictionary={dictionary}
      />
      
      {/* Auth Floating Card */}
      <AuthFloatingCard
        isOpen={isAuthCardOpen}
        onClose={() => setIsAuthCardOpen(false)}
        isAuthenticated={isAuthenticated}
        user={user}
        onLogin={handleLogin}
        onLogout={logout}
        dictionary={dictionary}
      />
    </div>
  );
};

export { NavigationSidebar };