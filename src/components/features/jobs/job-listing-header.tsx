'use client'

import React from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { SlidersHorizontal, X, Search, Menu } from "lucide-react"
import { JobFilters } from "@/types/job"

interface JobListingHeaderProps {
  title: string
  totalJobs: number
  searchQuery: string
  setSearchQuery: (query: string) => void
  filters: JobFilters
  setFilters: (filters: JobFilters) => void
  sortBy: string
  setSortBy: (sort: string) => void
  showFilters: boolean
  setShowFilters: (show: boolean) => void
  activeFilterCount: number
  clearFilters: () => void
  sortOptions: Array<{ value: string; label: string }>
  dictionary: any
  isMobileMenuOpen?: boolean
  onToggleMobileMenu?: () => void
}

const JobListingHeader = React.memo(function JobListingHeader({
  title,
  totalJobs,
  searchQuery,
  setSearchQuery,
  filters,
  setFilters,
  sortBy,
  setSortBy,
  showFilters,
  setShowFilters,
  activeFilterCount,
  clearFilters,
  sortOptions,
  dictionary,
  isMobileMenuOpen,
  onToggleMobileMenu
}: JobListingHeaderProps) {
  
  const toggleFilters = () => {
    setShowFilters(!showFilters)
  }

  return (
    <div className="fixed top-0 left-0 lg:left-20 right-0 z-[60] bg-gray-50/95 dark:bg-gray-900/95 backdrop-blur-sm border-b border-gray-200 dark:border-gray-800">
      <div className="container max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-3 sm:py-6">
        <div className="mb-2 sm:mb-4">
          <h1 className="hidden sm:block text-lg sm:text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white mb-1 sm:mb-2">
            {title.includes('Huntier') ? (
              <>
                {title.split('Huntier')[0]}
                <span className="text-emerald-600">Huntier</span>
                {title.split('Huntier')[1]}
              </>
            ) : (
              title
            )}
          </h1>
        </div>

        <div className="flex flex-col gap-3">
          {/* Desktop layout - all in one row */}
          <div className="hidden sm:flex items-center gap-3">
            {/* Filter button */}
            <Button
              variant="outline"
              size="sm"
              onClick={toggleFilters}
              className="relative h-9 sm:h-10 px-2 sm:px-4 shrink-0"
            >
              <SlidersHorizontal className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
              <span className="hidden sm:inline text-sm">{dictionary?.jobs?.filters || 'Filters'}</span>
              <span className="sm:hidden text-xs">{dictionary?.jobs?.filters || 'Filter'}</span>
              {activeFilterCount > 0 && (
                <Badge 
                  variant="destructive" 
                  className="absolute -top-2 -right-2 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs"
                >
                  {activeFilterCount}
                </Badge>
              )}
            </Button>

            {activeFilterCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearFilters}
                className="text-gray-500 hover:text-gray-700 h-9 sm:h-10 px-2 sm:px-4 shrink-0"
              >
                <X className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                <span className="hidden sm:inline text-sm">{dictionary?.jobs?.clearFilters || 'Clear filters'}</span>
                <span className="sm:hidden text-xs">{dictionary?.jobs?.clearFilters || 'Clear'}</span>
              </Button>
            )}

            {/* Job count - hidden on small screens */}
            <p className="text-gray-600 dark:text-gray-400 text-sm shrink-0 hidden md:block">
              {totalJobs === 1 
                ? dictionary?.jobs?.search?.jobFound?.replace('{0}', totalJobs.toString()) || `${totalJobs} job found`
                : dictionary?.jobs?.search?.jobsFound?.replace('{0}', totalJobs.toString()) || `${totalJobs} jobs found`
              }
            </p>

            {/* Search bar - flexible width */}
            <div className="relative flex-1">
              <Search className="absolute left-2 sm:left-3 top-1/2 transform -translate-y-1/2 h-3 w-3 sm:h-4 sm:w-4 text-gray-400" />
              <Input
                placeholder={dictionary?.jobs?.search?.placeholder || "Search jobs..."}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 sm:pl-10 h-9 sm:h-10 text-sm"
              />
            </div>
            
            {/* Sort dropdown */}
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-20 sm:w-32 lg:w-48 h-9 sm:h-10 shrink-0 text-xs sm:text-sm">
                <SelectValue placeholder={dictionary?.jobs?.sorting?.sortBy || "Sort"} />
              </SelectTrigger>
              <SelectContent>
                {sortOptions.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    <span className="hidden sm:inline">{option.label}</span>
                    <span className="sm:hidden">
                      {option.label.split(':')[0].split(' ')[0]}
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Mobile layout */}
          <div className="sm:hidden flex flex-col gap-3">
            {/* Top row: Hamburger button and search bar */}
            <div className="flex items-center gap-3">
              {/* Hamburger button */}
              {onToggleMobileMenu && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-10 w-10 p-0 shrink-0"
                  onClick={onToggleMobileMenu}
                >
                  <Menu className="h-5 w-5" />
                </Button>
              )}
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder={dictionary?.jobs?.search?.placeholder || "Search jobs..."}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 h-10 text-sm"
                />
              </div>
            </div>
            
            {/* Bottom row: Filter and Sort buttons */}
            <div className="flex items-center gap-3">
              {/* Filter button */}
              <Button
                variant="outline"
                size="sm"
                onClick={toggleFilters}
                className="relative h-10 px-4 flex-1"
              >
                <SlidersHorizontal className="w-4 h-4 mr-2" />
                <span className="text-sm">{dictionary?.jobs?.filters || 'Filters'}</span>
                {activeFilterCount > 0 && (
                  <Badge 
                    variant="destructive" 
                    className="absolute -top-2 -right-2 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs"
                  >
                    {activeFilterCount}
                  </Badge>
                )}
              </Button>

              {/* Sort dropdown */}
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-32 h-10 flex-1 text-sm">
                  <SelectValue placeholder={dictionary?.jobs?.sorting?.sortBy || "Sort"} />
                </SelectTrigger>
                <SelectContent>
                  {sortOptions.map(option => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Clear filters button for mobile */}
            {activeFilterCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearFilters}
                className="text-gray-500 hover:text-gray-700 h-8 px-4 self-center"
              >
                <X className="w-4 h-4 mr-1" />
                <span className="text-sm">{dictionary?.jobs?.clearFilters || 'Clear filters'}</span>
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
})

export { JobListingHeader }