import React from "react"
import { Card, CardContent } from "@/components/ui/card"

interface JobCardSkeletonProps {
  count?: number
}

const JobCardSkeleton = React.memo(function JobCardSkeleton({ count = 6 }: JobCardSkeletonProps) {
  return (
    <>
      {Array.from({ length: count }, (_, index) => (
        <Card key={`skeleton-${index}`} className="animate-pulse">
          <CardContent className="p-5 sm:p-6">
            <div className="flex gap-4">
              {/* Company Logo Skeleton */}
              <div className="h-10 w-10 sm:h-14 sm:w-14 rounded-full bg-gray-200 dark:bg-gray-700 flex-shrink-0" />
              
              <div className="flex-1 space-y-3">
                {/* Job Title & Company Skeleton */}
                <div className="space-y-2">
                  <div className="h-4 sm:h-5 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
                  <div className="h-3 sm:h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
                </div>
                
                {/* Job Meta Skeleton */}
                <div className="flex flex-wrap gap-4">
                  <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-24" />
                  <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-32" />
                  <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-20" />
                </div>
                
                {/* Skills Skeleton */}
                <div className="flex flex-wrap gap-1.5 mt-4">
                  {Array.from({ length: 3 }, (_, i) => (
                    <div key={i} className="h-6 bg-gray-200 dark:bg-gray-700 rounded-full px-3 w-16" />
                  ))}
                  <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded-full px-3 w-12" />
                </div>
                
                {/* Employment Type Badges Skeleton */}
                <div className="flex flex-wrap gap-2 mt-3">
                  <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded w-16" />
                  <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded w-20" />
                </div>
              </div>
            </div>
            
            {/* Action buttons skeleton */}
            <div className="absolute right-4 top-4 flex gap-2">
              <div className="h-8 w-8 bg-gray-200 dark:bg-gray-700 rounded" />
              <div className="h-8 w-16 bg-gray-200 dark:bg-gray-700 rounded" />
            </div>
          </CardContent>
        </Card>
      ))}
    </>
  )
})

export { JobCardSkeleton }