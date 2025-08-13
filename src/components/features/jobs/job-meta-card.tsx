import { Clock, MapPin, DollarSign, Building2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { SmartLogo, useSmartLogo } from "@/components/ui/smart-logo"
import { getRelativeTimeI18n } from "@/lib/utils"
import { ApplicationButton } from "./ApplicationButton"
import { useState, useEffect } from "react"
import { getDictionaryAsync } from "@/lib/dictionary"

interface JobMetaCardProps {
  jobTitle: string
  companyName: string
  companyLogo?: string
  salaryMin?: number
  salaryMax?: number
  location: string
  employmentType?: 'full-time' | 'part-time' | 'contract'
  postedDate: Date
  jobId: string
  lang: string
  onApplicationClick?: () => void
  refreshTrigger?: number
}

export function JobMetaCard({ 
  jobTitle,
  companyName,
  companyLogo,
  salaryMin,
  salaryMax,
  location,
  employmentType,
  postedDate,
  jobId,
  lang,
  onApplicationClick,
  refreshTrigger
}: JobMetaCardProps) {
  const [dictionary, setDictionary] = useState<any>(null)
  const { logoUrl, fallbackText, alt, preferDarkBackground } = useSmartLogo(companyLogo, companyName)
  
  useEffect(() => {
    const loadDictionary = async () => {
      const dict = await getDictionaryAsync(lang)
      setDictionary(dict)
    }
    loadDictionary()
  }, [lang])
  
  const formatSalary = (salaryMin?: number, salaryMax?: number) => {
    const t = dictionary?.jobs || {}
    
    if (!salaryMin && !salaryMax) return t.salaryNotSpecified || 'Salary not specified'
    
    const from = t.salaryFrom || 'From'
    const upTo = t.salaryUpTo || 'Up to'
    
    if (salaryMin && salaryMax) {
      return `RM${salaryMin.toLocaleString()} - RM${salaryMax.toLocaleString()}`
    }
    if (salaryMin) return `${from} RM${salaryMin.toLocaleString()}`
    if (salaryMax) return `${upTo} RM${salaryMax.toLocaleString()}`
    return t.salaryNotSpecified || 'Salary not specified'
  }

  const getEmploymentTypeBadge = (type: 'full-time' | 'part-time' | 'contract') => {
    const styles = {
      'full-time': 'bg-emerald-100 text-emerald-800 dark:bg-emerald-800 dark:text-emerald-100',
      'part-time': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-800 dark:text-yellow-100',
      'contract': 'bg-purple-100 text-purple-800 dark:bg-purple-800 dark:text-purple-100'
    }

    const t = dictionary?.jobs || {}
    const labels = {
      'full-time': t.fullTime || 'Full Time',
      'part-time': t.partTime || 'Part Time',
      'contract': t.contract || 'Contract'
    }

    return (
      <Badge className={styles[type]}>
        {labels[type]}
      </Badge>
    )
  }


  return (
    <Card>
      <CardContent className="space-y-4 pt-5">
        {/* Job Title with Company Logo */}
        <div className="flex items-center gap-3 mb-1">
          {/* Company Logo */}
          <SmartLogo
            src={logoUrl}
            alt={alt}
            fallbackText={fallbackText}
            preferDarkBackground={preferDarkBackground}
            className="w-12 h-12 rounded-lg"
            imageClassName="w-full h-full"
            containerClassName="text-sm"
          />
          {/* Job Title */}
          <h3 className="font-bold text-lg text-gray-900 dark:text-white">
            {jobTitle}
          </h3>
        </div>

        {/* Company Name */}
        <div className="flex items-center gap-2 pt-4">
          <Building2 className="w-4 h-4 text-gray-400" />
          <span className="text-gray-700 dark:text-gray-300 font-medium">
            {companyName}
          </span>
        </div>

        {/* Salary Range */}
        <div className="flex items-center gap-2">
          <DollarSign className="w-4 h-4 text-gray-400" />
          <span className="text-emerald-600 dark:text-emerald-400 font-medium">
            {formatSalary(salaryMin, salaryMax)}
          </span>
        </div>

        {/* Location */}
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-gray-400" />
          <span className="text-gray-700 dark:text-gray-300">
            {location}
          </span>
        </div>

        {/* Job Type and Posted Time */}
        <div className="flex items-center justify-between">
          <div>
            {employmentType && getEmploymentTypeBadge(employmentType)}
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-gray-400" />
            <span className="text-gray-600 dark:text-gray-400 text-sm">
              {dictionary?.jobs?.posted || 'Posted'} {getRelativeTimeI18n(postedDate, dictionary)}
            </span>
          </div>
        </div>

        {/* Apply Job Button */}
        <div className="pt-4">
          <ApplicationButton 
            jobId={parseInt(jobId)}
            lang={lang}
            variant="button"
            size="md"
            className="w-full"
            onApplicationClick={onApplicationClick}
            refreshTrigger={refreshTrigger}
          />
        </div>
      </CardContent>
    </Card>
  )
}