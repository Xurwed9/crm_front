export interface JournalLesson {
  id: number
  lesson_number: number
  lesson_date: string
  start_time: string
  end_time: string
  topic: string
  description: string
  lesson_type: string
  lesson_type_display: string
  status: string
  status_display: string
  group: string
  course: string
  teacher: string | null
}

export interface JournalAttendance {
  id: number
  student_id: number
  student_name: string
  status: string
  status_display: string
  reason: string
  comment: string
}

export interface JournalGrade {
  id: number
  student_id: number
  student_name: string
  grade: number
  comment: string
}

export interface JournalExamResult {
  id: number
  student_id: number
  student_name: string
  score: number
  comment: string
}

export interface JournalExam {
  id: number
  title: string
  description: string
  maximum_score: number
  passing_score: number
  date: string
  results: JournalExamResult[]
}

export interface JournalHomeworkSubmission {
  id: number
  student_id: number
  student_name: string
  grade: number
  feedback: string
  submitted_at: string
  graded_at: string
}

export interface JournalHomework {
  id: number
  title: string
  description: string
  deadline: string
  submissions: JournalHomeworkSubmission[]
}

export interface JournalComment {
  id: number
  author: string
  author_role: string
  content: string
  created_at: string
}

export interface JournalDetail {
  lesson: JournalLesson
  attendance: JournalAttendance[]
  grades: JournalGrade[]
  homeworks: JournalHomework[]
  exam: JournalExam | null
  comments: JournalComment[]
}

export interface JournalEntry {
  student_id: number
  student: string
  attendance_id: number | null
  attendance: string
  grade_id: number | null
  grade: number
  exam_score: number
  exam_maximum: number
  homework_status: string
}

export interface JournalCommentCreate {
  content: string
}

export interface JournalLessonEntry {
  lesson_id: number
  lesson_date: string
  lesson_number: number
  topic: string
  lesson_type: string
  start_time: string
  end_time: string
  exam: {
    exam_id: number
    title: string
    maximum_score: number
    results: Record<number, { id: number; score: number }>
  } | null
  students: {
    student_id: number
    student_name: string
    attendance: string
    attendance_id: number | null
    grade: number
    grade_id: number | null
    exam_score: number
    exam_result_id: number | null
  }[]
}

export interface JournalListResponse {
  lessons: JournalLessonEntry[]
  students: { id: number; name: string }[]
}
