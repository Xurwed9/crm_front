export interface Enrollment {
  id: number
  name: string
  course: string
  teacher: string | null
  status: string
  status_display: string
}

export interface EnrollmentDetail extends Enrollment {
  students: string[]
  schedule: string
  room: string
  max_students: number
  start_date: string
  end_date: string
  created_at: string
  updated_at: string
}

export interface EnrollmentCreate {
  name: string
  course: string
  teacher: string
  students?: string[]
  schedule: string
  room: string
  max_students: number
  start_date: string
  end_date: string
  status?: string
}

export type EnrollmentUpdate = Partial<EnrollmentCreate>

export interface EnrollmentsResponse {
  count: number
  next: string | null
  previous: string | null
  results: Enrollment[]
}
