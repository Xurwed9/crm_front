import { useQuery } from "@tanstack/react-query"
import {
  getAttendanceReportApi,
  getMonthlyReportApi,
  getPaymentsReportApi,
  getStudentsReportApi,
  getTeachersReportApi,
} from "@/api/reports"
import type {
  AttendanceReport,
  MonthlyReport,
  PaymentsReport,
  StudentsReport,
  TeachersReport,
} from "@/types/reports"

export function useAttendanceReport(params?: {
  date_from?: string
  date_to?: string
  group?: string
  teacher?: string
}) {
  return useQuery<AttendanceReport>({
    queryKey: ["attendanceReport", params],
    queryFn: () => getAttendanceReportApi(params),
  })
}

export function useMonthlyReport(params?: {
  year?: number
  month?: string
}) {
  return useQuery<MonthlyReport>({
    queryKey: ["monthlyReport", params],
    queryFn: () => getMonthlyReportApi(params),
  })
}

export function usePaymentsReport(params?: {
  date_from?: string
  date_to?: string
}) {
  return useQuery<PaymentsReport>({
    queryKey: ["paymentsReport", params],
    queryFn: () => getPaymentsReportApi(params),
  })
}

export function useStudentsReport(params?: {
  search?: string
  group?: string
}) {
  return useQuery<StudentsReport>({
    queryKey: ["studentsReport", params],
    queryFn: () => getStudentsReportApi(params),
  })
}

export function useTeachersReport(params?: {
  search?: string
}) {
  return useQuery<TeachersReport>({
    queryKey: ["teachersReport", params],
    queryFn: () => getTeachersReportApi(params),
  })
}
