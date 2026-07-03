export interface AttendanceReport {
  total_students?: number
  present?: number
  absent?: number
  late?: number
  excused?: number
  attendance_percentage?: number
  daily_trend?: { date: string; percentage: number }[]
  monthly_trend?: { month: string; percentage: number }[]
  by_group?: { group: string; percentage: number; present: number; total: number }[]
  by_teacher?: { teacher: string; percentage: number; present: number; total: number }[]
  by_student?: { student: string; percentage: number; present: number; total: number }[]
}

export interface MonthlyReport {
  month?: string
  year?: number
  students_joined?: number
  lessons_completed?: number
  homework_assigned?: number
  homework_submitted?: number
  average_grade?: number
  average_exam_score?: number
  attendance_percentage?: number
  income?: number
  expenses?: number
  growth_percentage?: number
  monthly_data?: { month: string; value: number; label?: string }[]
}

export interface PaymentsReport {
  total_revenue?: number
  monthly_revenue?: number
  total_discounts?: number
  outstanding_debts?: number
  paid_students?: number
  unpaid_students?: number
  by_method?: { method: string; total: number; count: number }[]
  revenue_by_month?: { month: string; revenue: number }[]
  revenue_by_group?: { group: string; revenue: number }[]
  revenue_by_course?: { course: string; revenue: number }[]
  debt_distribution?: { range: string; count: number }[]
}

export interface StudentsReport {
  total_students?: number
  active_students?: number
  inactive_students?: number
  attendance_ranking?: { student: string; percentage: number }[]
  top_students?: { student: string; average_grade: number }[]
  lowest_attendance?: { student: string; percentage: number }[]
  highest_grades?: { student: string; grade: number }[]
  homework_completion?: { student: string; completion_rate: number }[]
}

export interface TeachersReport {
  total_teachers?: number
  active_teachers?: number
  lessons_conducted?: number
  attendance_performance?: number
  average_student_grade?: number
  exam_results?: number
  homework_completion_rate?: number
  teacher_ranking?: { teacher: string; score: number }[]
}

export interface ReportKPIs {
  total_students?: number
  total_teachers?: number
  total_groups?: number
  total_lessons?: number
  attendance_rate?: number
  homework_completion?: number
  average_exam_score?: number
  average_grade?: number
  monthly_revenue?: number
  outstanding_debts?: number
}

export interface OverviewReport {
  kpis?: ReportKPIs
  attendance?: AttendanceReport
  monthly?: MonthlyReport
  payments?: PaymentsReport
  students?: StudentsReport
  teachers?: TeachersReport
}
