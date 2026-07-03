import axiosInstance from "./axios"
import type { Teacher, TeacherCreate, TeacherUpdate } from "@/types/user"

export const getTeachersApi = async (params?: { page?: number; search?: string }): Promise<{ count: number; next: string | null; previous: string | null; results: Teacher[] }> => {
  const res = await axiosInstance.get("/api/teachers/", { params })
  return res.data
}

export const getTeacherApi = async (id: number): Promise<Teacher> => {
  const res = await axiosInstance.get(`/api/teachers/${id}/`)
  return res.data
}

export const createTeacherApi = async (data: TeacherCreate): Promise<Teacher> => {
  const res = await axiosInstance.post("/api/teachers/", data)
  return res.data
}

export const updateTeacherApi = async (id: number, data: TeacherUpdate): Promise<Teacher> => {
  const res = await axiosInstance.patch(`/api/teachers/${id}/`, data)
  return res.data
}

export const deleteTeacherApi = async (id: number): Promise<void> => {
  await axiosInstance.delete(`/api/teachers/${id}/`)
}
