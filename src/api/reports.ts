import axiosInstance from "./axios"
import type {
  AttendanceReport,
  MonthlyReport,
  PaymentsReport,
  StudentsReport,
  TeachersReport,
} from "@/types/reports"

export const getAttendanceReportApi = async (params?: {
  date_from?: string
  date_to?: string
  group?: string
  teacher?: string
}): Promise<AttendanceReport> => {
  const res = await axiosInstance.get("/api/reports/attendance/", { params })
  return res.data
}

export const getMonthlyReportApi = async (params?: {
  year?: number
  month?: string
}): Promise<MonthlyReport> => {
  const res = await axiosInstance.get("/api/reports/monthly/", { params })
  return res.data
}

export const getPaymentsReportApi = async (params?: {
  date_from?: string
  date_to?: string
}): Promise<PaymentsReport> => {
  const res = await axiosInstance.get("/api/reports/payments/", { params })
  return res.data
}

export const getStudentsReportApi = async (params?: {
  search?: string
  group?: string
}): Promise<StudentsReport> => {
  const res = await axiosInstance.get("/api/reports/students/", { params })
  return res.data
}

export const getTeachersReportApi = async (params?: {
  search?: string
}): Promise<TeachersReport> => {
  const res = await axiosInstance.get("/api/reports/teachers/", { params })
  return res.data
}
