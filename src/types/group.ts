export interface Group {
  id: number
  name: string
  course: string
  teacher: string | null
  student_count?: number
  max_students?: number
  schedule?: string
  room?: string
  start_date?: string
  end_date?: string
  status: string
  status_display: string
}

export interface GroupDetail {
  id: number
  name: string
  course: string
  teacher: string | null
  students: string[]
  schedule: string
  room: string
  max_students: number
  start_date: string
  end_date: string
  status: string
  status_display: string
  created_at: string
  updated_at: string
}

export interface GroupCreate {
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

export type GroupUpdate = Partial<GroupCreate>

export interface GroupsResponse {
  count: number
  next: string | null
  previous: string | null
  results: Group[]
}
