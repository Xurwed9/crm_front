export interface Exam {
  id: number
  lesson: string
  title: string
  description?: string
  maximum_score: number
  passing_score: number
  date: string
  created_at: string
  updated_at: string
}

export interface ExamCreate {
  lesson: number
  title: string
  description?: string
  maximum_score: number
  passing_score: number
  date: string
}

export type ExamUpdate = Partial<ExamCreate>

export interface ExamsResponse {
  count: number
  next: string | null
  previous: string | null
  results: Exam[]
}

export interface ExamResult {
  id: number
  exam: string
  student: string
  score: number
  comment?: string
  created_at: string
  updated_at: string
}

export interface ExamResultCreate {
  exam: number
  student: number
  score: number
  comment?: string
}

export type ExamResultUpdate = Partial<ExamResultCreate>

export interface ExamResultsResponse {
  count: number
  next: string | null
  previous: string | null
  results: ExamResult[]
}
