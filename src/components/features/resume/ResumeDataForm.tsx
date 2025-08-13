'use client'

import { useState, memo } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react'
import type { ResumeData } from './types'

interface ResumeDataFormProps {
  data: ResumeData
  updateData: (field: string, value: any) => void
  isOptimized?: boolean
}

export const ResumeDataForm = memo(({ data, updateData, isOptimized = false }: ResumeDataFormProps) => {
  const [localCurrentPage, setLocalCurrentPage] = useState(0)
  
  const pages = [
    {
      title: 'Personal Information',
      content: (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">Full Name</Label>
            <Input
              value={data.personalInfo.name}
              onChange={(e) => updateData('personalInfo.name', e.target.value)}
              className="border border-emerald-200 dark:border-emerald-800 focus:border-emerald-400 dark:focus:border-emerald-600 rounded-xl bg-emerald-50/30 dark:bg-emerald-900/10"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">Email</Label>
            <Input
              value={data.personalInfo.email}
              onChange={(e) => updateData('personalInfo.email', e.target.value)}
              className="border border-emerald-200 dark:border-emerald-800 focus:border-emerald-400 dark:focus:border-emerald-600 rounded-xl bg-emerald-50/30 dark:bg-emerald-900/10"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">Phone</Label>
            <Input
              value={data.personalInfo.phone}
              onChange={(e) => updateData('personalInfo.phone', e.target.value)}
              className="border border-emerald-200 dark:border-emerald-800 focus:border-emerald-400 dark:focus:border-emerald-600 rounded-xl bg-emerald-50/30 dark:bg-emerald-900/10"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">Address</Label>
            <Input
              value={data.personalInfo.address}
              onChange={(e) => updateData('personalInfo.address', e.target.value)}
              className="border border-emerald-200 dark:border-emerald-800 focus:border-emerald-400 dark:focus:border-emerald-600 rounded-xl bg-emerald-50/30 dark:bg-emerald-900/10"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">LinkedIn</Label>
            <Input
              value={data.personalInfo.linkedin}
              onChange={(e) => updateData('personalInfo.linkedin', e.target.value)}
              className="border border-emerald-200 dark:border-emerald-800 focus:border-emerald-400 dark:focus:border-emerald-600 rounded-xl bg-emerald-50/30 dark:bg-emerald-900/10"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">Birth Date</Label>
            <Input
              type="date"
              value={data.personalInfo.birthDate}
              onChange={(e) => updateData('personalInfo.birthDate', e.target.value)}
              className="border border-emerald-200 dark:border-emerald-800 focus:border-emerald-400 dark:focus:border-emerald-600 rounded-xl bg-emerald-50/30 dark:bg-emerald-900/10"
            />
          </div>
        </div>
      )
    },
    {
      title: 'Professional Summary',
      content: (
        <div className="space-y-4">
          <div className="space-y-1">
            <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">Summary</Label>
            <Textarea
              value={data.summary}
              onChange={(e) => updateData('summary', e.target.value)}
              rows={6}
              className="border border-emerald-200 dark:border-emerald-800 focus:border-emerald-400 dark:focus:border-emerald-600 rounded-xl bg-emerald-50/30 dark:bg-emerald-900/10"
            />
          </div>
        </div>
      )
    },
    {
      title: 'Education',
      content: (
        <div className="space-y-6">
          {data.education.slice(0, 2).map((edu, index) => (
            <div key={index} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">Studies</Label>
                  <Input
                    value={edu.studies}
                    onChange={(e) => {
                      const newEducation = [...data.education]
                      newEducation[index].studies = e.target.value
                      updateData('education', newEducation)
                    }}
                    placeholder="e.g., High School Diploma, Bachelor's Degree, Certificate"
                    className="border border-emerald-200 dark:border-emerald-800 focus:border-emerald-400 dark:focus:border-emerald-600 rounded-xl bg-emerald-50/30 dark:bg-emerald-900/10"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">Institution</Label>
                  <Input
                    value={edu.institution}
                    onChange={(e) => {
                      const newEducation = [...data.education]
                      newEducation[index].institution = e.target.value
                      updateData('education', newEducation)
                    }}
                    placeholder="School/University name"
                    className="border border-emerald-200 dark:border-emerald-800 focus:border-emerald-400 dark:focus:border-emerald-600 rounded-xl bg-emerald-50/30 dark:bg-emerald-900/10"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">Duration</Label>
                  <Input
                    value={edu.duration}
                    onChange={(e) => {
                      const newEducation = [...data.education]
                      newEducation[index].duration = e.target.value
                      updateData('education', newEducation)
                    }}
                    placeholder="e.g., 2015 - 2019 or 2020 - Present"
                    className="border border-emerald-200 dark:border-emerald-800 focus:border-emerald-400 dark:focus:border-emerald-600 rounded-xl bg-emerald-50/30 dark:bg-emerald-900/10"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">CGPA</Label>
                  <Input
                    value={edu.cgpa}
                    onChange={(e) => {
                      const newEducation = [...data.education]
                      newEducation[index].cgpa = e.target.value
                      updateData('education', newEducation)
                    }}
                    placeholder="e.g., 3.8/4.0"
                    className="border border-emerald-200 dark:border-emerald-800 focus:border-emerald-400 dark:focus:border-emerald-600 rounded-xl bg-emerald-50/30 dark:bg-emerald-900/10"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )
    },
    {
      title: 'Work Experience',
      content: (
        <div className="space-y-6">
          {data.experience.map((exp, index) => (
            <div key={index} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div className="space-y-1">
                  <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">Job Title</Label>
                  <Input
                    value={exp.title}
                    onChange={(e) => {
                      const newExperience = [...data.experience]
                      newExperience[index].title = e.target.value
                      updateData('experience', newExperience)
                    }}
                    className="border border-emerald-200 dark:border-emerald-800 focus:border-emerald-400 dark:focus:border-emerald-600 rounded-xl bg-emerald-50/30 dark:bg-emerald-900/10"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">Company</Label>
                  <Input
                    value={exp.company}
                    onChange={(e) => {
                      const newExperience = [...data.experience]
                      newExperience[index].company = e.target.value
                      updateData('experience', newExperience)
                    }}
                    className="border border-emerald-200 dark:border-emerald-800 focus:border-emerald-400 dark:focus:border-emerald-600 rounded-xl bg-emerald-50/30 dark:bg-emerald-900/10"
                  />
                </div>
                <div className="space-y-1 md:col-span-2">
                  <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">Duration</Label>
                  <Input
                    value={exp.duration}
                    onChange={(e) => {
                      const newExperience = [...data.experience]
                      newExperience[index].duration = e.target.value
                      updateData('experience', newExperience)
                    }}
                    className="border border-emerald-200 dark:border-emerald-800 focus:border-emerald-400 dark:focus:border-emerald-600 rounded-xl bg-emerald-50/30 dark:bg-emerald-900/10"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">Description</Label>
                <Textarea
                  value={exp.description}
                  onChange={(e) => {
                    const newExperience = [...data.experience]
                    newExperience[index].description = e.target.value
                    updateData('experience', newExperience)
                  }}
                  rows={4}
                  className="border border-emerald-200 dark:border-emerald-800 focus:border-emerald-400 dark:focus:border-emerald-600 rounded-xl bg-emerald-50/30 dark:bg-emerald-900/10"
                />
              </div>
            </div>
          ))}
        </div>
      )
    },
    {
      title: 'Projects',
      content: (
        <div className="space-y-6">
          {data.projects.map((project, index) => (
            <div key={index} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
              <div className="space-y-4">
                <div className="space-y-1">
                  <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">Project Name</Label>
                  <Input
                    value={project.name}
                    onChange={(e) => {
                      const newProjects = [...data.projects]
                      newProjects[index].name = e.target.value
                      updateData('projects', newProjects)
                    }}
                    className="border border-emerald-200 dark:border-emerald-800 focus:border-emerald-400 dark:focus:border-emerald-600 rounded-xl bg-emerald-50/30 dark:bg-emerald-900/10"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">Description</Label>
                  <Textarea
                    value={project.description}
                    onChange={(e) => {
                      const newProjects = [...data.projects]
                      newProjects[index].description = e.target.value
                      updateData('projects', newProjects)
                    }}
                    rows={3}
                    className="border border-emerald-200 dark:border-emerald-800 focus:border-emerald-400 dark:focus:border-emerald-600 rounded-xl bg-emerald-50/30 dark:bg-emerald-900/10"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">Technologies</Label>
                  <Input
                    value={project.technologies}
                    onChange={(e) => {
                      const newProjects = [...data.projects]
                      newProjects[index].technologies = e.target.value
                      updateData('projects', newProjects)
                    }}
                    className="border border-emerald-200 dark:border-emerald-800 focus:border-emerald-400 dark:focus:border-emerald-600 rounded-xl bg-emerald-50/30 dark:bg-emerald-900/10"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )
    },
    {
      title: 'Extracurricular & Achievements',
      content: (
        <div className="space-y-6">
          <div className="space-y-4">
            <div className="space-y-1">
              <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">Extracurricular Activities</Label>
              <Textarea
                value={data.extracurricular.activities.join('\n')}
                onChange={(e) => updateData('extracurricular.activities', e.target.value.split('\n').filter(s => s.trim()))}
                rows={4}
                placeholder="List your extracurricular activities, one per line"
                className="border border-emerald-200 dark:border-emerald-800 focus:border-emerald-400 dark:focus:border-emerald-600 rounded-xl bg-emerald-50/30 dark:bg-emerald-900/10"
              />
            </div>
            
            <div className="space-y-1">
              <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">Academic Achievements</Label>
              <Textarea
                value={data.extracurricular.achievements.join('\n')}
                onChange={(e) => updateData('extracurricular.achievements', e.target.value.split('\n').filter(s => s.trim()))}
                rows={4}
                placeholder="List your academic achievements, one per line"
                className="border border-emerald-200 dark:border-emerald-800 focus:border-emerald-400 dark:focus:border-emerald-600 rounded-xl bg-emerald-50/30 dark:bg-emerald-900/10"
              />
            </div>
            
            <div className="space-y-1">
              <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">Awards & Recognition</Label>
              <Textarea
                value={data.extracurricular.awards.join('\n')}
                onChange={(e) => updateData('extracurricular.awards', e.target.value.split('\n').filter(s => s.trim()))}
                rows={4}
                placeholder="List your awards and recognition, one per line"
                className="border border-emerald-200 dark:border-emerald-800 focus:border-emerald-400 dark:focus:border-emerald-600 rounded-xl bg-emerald-50/30 dark:bg-emerald-900/10"
              />
            </div>
          </div>
        </div>
      )
    },
    {
      title: 'Skills & Certifications',
      content: (
        <div className="space-y-6">
          <div className="space-y-1">
            <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">Technical Skills</Label>
            <Input
              value={data.skills.technical.join(', ')}
              onChange={(e) => updateData('skills.technical', e.target.value.split(', ').filter(s => s.trim()))}
              placeholder="JavaScript, React, Node.js, etc."
              className="border border-emerald-200 dark:border-emerald-800 focus:border-emerald-400 dark:focus:border-emerald-600 rounded-xl bg-emerald-50/30 dark:bg-emerald-900/10"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">Soft Skills</Label>
            <Input
              value={data.skills.soft.join(', ')}
              onChange={(e) => updateData('skills.soft', e.target.value.split(', ').filter(s => s.trim()))}
              placeholder="Leadership, Communication, etc."
              className="border border-emerald-200 dark:border-emerald-800 focus:border-emerald-400 dark:focus:border-emerald-600 rounded-xl bg-emerald-50/30 dark:bg-emerald-900/10"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">Languages</Label>
            <Input
              value={data.skills.languages.join(', ')}
              onChange={(e) => updateData('skills.languages', e.target.value.split(', ').filter(s => s.trim()))}
              placeholder="English, Spanish, etc."
              className="border border-emerald-200 dark:border-emerald-800 focus:border-emerald-400 dark:focus:border-emerald-600 rounded-xl bg-emerald-50/30 dark:bg-emerald-900/10"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">Certifications</Label>
            <Input
              value={data.certifications.join(', ')}
              onChange={(e) => updateData('certifications', e.target.value.split(', ').filter(s => s.trim()))}
              placeholder="AWS Certified Developer, etc."
              className="border border-emerald-200 dark:border-emerald-800 focus:border-emerald-400 dark:focus:border-emerald-600 rounded-xl bg-emerald-50/30 dark:bg-emerald-900/10"
            />
          </div>
        </div>
      )
    }
  ]

  return (
    <Card className={`p-6 ${isOptimized ? 'bg-gradient-to-r from-emerald-50 to-blue-50 dark:from-emerald-900/20 dark:to-blue-900/20 border-emerald-200 dark:border-emerald-700' : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700'}`}>
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className={`text-xl font-semibold flex items-center ${isOptimized ? 'text-emerald-700 dark:text-emerald-300' : 'text-gray-900 dark:text-white'}`}>
            {isOptimized && <Sparkles className="h-5 w-5 mr-2" />}
            {isOptimized ? 'Optimized Resume Data' : 'Extracted Resume Data'}
          </h3>
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-500 dark:text-gray-400">
              {localCurrentPage + 1} of {pages.length}
            </span>
          </div>
        </div>
        
        <div className="flex items-center justify-center space-x-4 mb-6">
          {pages.map((_, index) => (
            <div key={index} className="flex items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
                index === localCurrentPage 
                  ? 'bg-emerald-500 text-white' 
                  : 'bg-gray-200 dark:bg-gray-600 text-gray-600 dark:text-gray-300'
              }`}>
                {index + 1}
              </div>
              {index < pages.length - 1 && (
                <div className={`w-12 h-0.5 mx-2 ${
                  index < localCurrentPage ? 'bg-emerald-500' : 'bg-gray-300 dark:bg-gray-600'
                }`} />
              )}
            </div>
          ))}
        </div>
        
        <div className="text-center mb-4">
          <h4 className="text-lg font-medium text-gray-700 dark:text-gray-300">
            {pages[localCurrentPage].title}
          </h4>
        </div>
      </div>
      
      <div className="min-h-[400px]">
        {pages[localCurrentPage].content}
      </div>
      
      <div className="flex justify-between items-center mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
        <Button
          variant="outline"
          onClick={() => setLocalCurrentPage(Math.max(0, localCurrentPage - 1))}
          disabled={localCurrentPage === 0}
          className="flex items-center space-x-2"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>Previous</span>
        </Button>
        
        <Button
          variant="outline"
          onClick={() => setLocalCurrentPage(Math.min(pages.length - 1, localCurrentPage + 1))}
          disabled={localCurrentPage === pages.length - 1}
          className="flex items-center space-x-2"
        >
          <span>Next</span>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </Card>
  )
})