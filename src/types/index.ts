export interface UserProfile {
  identity: {
    firstName: string
    lastName: string
    email: string
    phone: string
    location: string
    linkedin?: string
    github?: string
    portfolio?: string
  }
  summary: string
  experience: {
    company: string
    role: string
    startDate: string   
    endDate: string     
    bullets: string[]   
  }[]
  education: {
    institution: string
    degree: string
    field: string
    year: string
  }[]
  skills: {
    hard: string[]
    soft: string[]
  }
  languages: {
    name: string
    level: string
  }[]
  certifications?: {
    name: string
    issuer: string
    year: string
  }[]
  projects?: {
    name: string
    description: string
    url?: string
  }[]
}

export interface PageContext {
  url: string
  title: string
  metaDescription: string
  headings: string[]
  mainText: string  
}

export interface AdaptedCV {
  summary: string
  skills: { hard: string[]; soft: string[] }
  experience: { company: string; role: string; bullets: string[] }[]
  keywords: string[]
}

export type CVStyle = 'classic' | 'modern' | 'minimal'

export type ModelStatus =
  | { state: 'idle' }
  | { state: 'loading'; progress: number; text: string }
  | { state: 'ready' }
  | { state: 'generating' }
  | { state: 'error'; message: string }

export type ExtensionMessage =
  | { type: 'ADAPT_CV'; payload: { profile: UserProfile; pageContext: PageContext; style: CVStyle } }
  | { type: 'MODEL_PROGRESS'; payload: { progress: number; text: string } }
  | { type: 'CV_RESULT'; payload: AdaptedCV }
  | { type: 'CV_ERROR'; payload: string }

declare module 'solid-js' {
  namespace JSX {
    interface IntrinsicElements {
      'cv-progress-bar': { progress?: number; label?: string }
      'cv-style-picker': { style?: CVStyle }
      'cv-diff-viewer': { original?: string; adapted?: string }
      'cv-profile-summary': Record<string, never>
      'cv-onboarding': Record<string, never>
      'cv-popup': Record<string, never>
    }
  }
}
