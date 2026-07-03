export interface Homework {
  id: number
  lesson: string
  title: string
  description?: string
  deadline: string
  attachment?: string
  created_at: string
}

export interface HomeworkCreate {
  lesson: number
  title: string
  description?: string
  deadline: string
  attachment?: string
}

export type HomeworkUpdate = Partial<HomeworkCreate>

export interface HomeworksResponse {
  count: number
  next: string | null
  previous: string | null
  results: Homework[]
}

export interface Submission {
  id: number
  homework: string
  student: string
  answer?: string
  grade?: number
  feedback?: string
  submitted_at: string
  graded_at?: string
}

export interface SubmissionCreate {
  homework: number
  answer: string
}

export interface SubmissionGrade {
  grade: number
  feedback: string
}

export interface SubmissionsResponse {
  count: number
  next: string | null
  previous: string | null
  results: Submission[]
}
