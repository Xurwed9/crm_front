import axiosInstance from "./axios"

export interface AttendanceCreate {
  lesson: number
  student: number
  status: string
  reason?: string
  comment?: string
}

export interface AttendanceResponse {
  id: number
  lesson: string
  student: string
  status: string
  status_display: string
}

export const createAttendanceApi = async (data: AttendanceCreate): Promise<AttendanceResponse> => {
  const res = await axiosInstance.post("/api/attendance/attendances/create/", data)
  return res.data
}

export const updateAttendanceApi = async (id: number, data: Partial<AttendanceCreate>): Promise<AttendanceResponse> => {
  const res = await axiosInstance.patch(`/api/attendance/attendances/${id}/update/`, data)
  return res.data
}
