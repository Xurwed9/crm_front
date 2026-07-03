import axiosInstance from "./axios"
import type { Student, StudentCreate, StudentUpdate } from "@/types/user"

interface StudentsResponse {
  count: number
  next: string | null
  previous: string | null
  results: Student[]
}

export const getStudentsApi = async (params?: {
  page?: number
  search?: string
}): Promise<StudentsResponse> => {
  const res = await axiosInstance.get("/api/students/", { params })
  return res.data
}

export const getStudentApi = async (id: number): Promise<Student> => {
  const res = await axiosInstance.get(`/api/students/${id}/`)
  return res.data
}

export const createStudentApi = async (data: StudentCreate): Promise<Student> => {
  const res = await axiosInstance.post("/api/students/", data)
  return res.data
}

export const updateStudentApi = async (id: number, data: StudentUpdate): Promise<Student> => {
  const res = await axiosInstance.patch(`/api/students/${id}/`, data)
  return res.data
}

export const deleteStudentApi = async (id: number): Promise<void> => {
  await axiosInstance.delete(`/api/students/${id}/`)
}
