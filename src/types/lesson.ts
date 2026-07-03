export interface Lesson {
  id: number
  group: string
  course: string
  teacher: string
  lesson_number: number
  lesson_date: string
  start_time: string
  end_time: string
  topic: string
  lesson_type: string
  lesson_type_display: string
  status: string
  status_display: string
}

export interface LessonDetail extends Lesson {
  description?: string
  created_at?: string
  updated_at?: string
}

export interface LessonCreate {
  group: string
  course: string
  teacher: string
  lesson_number: number
  lesson_date: string
  start_time: string
  end_time: string
  topic: string
  description?: string
  lesson_type: string
  status: string
}

export type LessonUpdate = Partial<LessonCreate>

export interface LessonsResponse {
  count: number
  next: string | null
  previous: string | null
  results: Lesson[]
}

export interface GeneratePayload {
  group_id: number
}
