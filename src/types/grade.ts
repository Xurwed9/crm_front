export interface Grade {
  id: number
  lesson: string
  student: string
  teacher: string
  grade: number
  comment: string
  created_at: string
}

export interface GradeCreate {
  lesson: number
  student: number
  teacher?: string
  grade: number
  comment?: string
}

export type GradeUpdate = Partial<GradeCreate>

export interface GradesResponse {
  count: number
  next: string | null
  previous: string | null
  results: Grade[]
}
