// Resume data structure
export interface ResumeData {
  personalInfo: {
    name: string
    email: string
    phone: string
    address: string
    linkedin: string
    birthDate: string
  }
  summary: string
  education: {
    studies: string
    institution: string
    duration: string
    cgpa: string
  }[]
  experience: {
    title: string
    company: string
    duration: string
    description: string
  }[]
  skills: {
    technical: string[]
    soft: string[]
    languages: string[]
  }
  certifications: string[]
  projects: {
    name: string
    description: string
    technologies: string
  }[]
  extracurricular: {
    activities: string[]
    achievements: string[]
    awards: string[]
  }
}