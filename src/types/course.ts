export interface Course {
  id: number
  name: string
  description: string
  price: string
  duration: number
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface CourseCreate {
  name: string
  description?: string
  price: string
  duration: number
  is_active?: boolean
}

export type CourseUpdate = Partial<CourseCreate>

export interface CoursesResponse {
  count: number
  next: string | null
  previous: string | null
  results: Course[]
}
