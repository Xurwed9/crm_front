import axiosInstance from "./axios"
import type { Lesson, LessonCreate, LessonUpdate, LessonsResponse, GeneratePayload } from "@/types/lesson"

export const getLessonsApi = async (params?: {
  page?: number
  search?: string
  date_from?: string
  date_to?: string
}): Promise<LessonsResponse> => {
  const res = await axiosInstance.get("/api/lessons/lessons/", { params })
  return res.data
}

export const getLessonApi = async (id: number): Promise<Lesson> => {
  const res = await axiosInstance.get(`/api/lessons/lessons/${id}/`)
  return res.data
}

export const createLessonApi = async (data: LessonCreate): Promise<Lesson> => {
  const res = await axiosInstance.post("/api/lessons/lessons/create/", data)
  return res.data
}

export const updateLessonApi = async (id: number, data: LessonUpdate): Promise<Lesson> => {
  const res = await axiosInstance.patch(`/api/lessons/lessons/${id}/update/`, data)
  return res.data
}

export const deleteLessonApi = async (id: number): Promise<void> => {
  await axiosInstance.delete(`/api/lessons/lessons/${id}/delete/`)
}

export const generateLessonsApi = async (data: GeneratePayload): Promise<Lesson[]> => {
  const res = await axiosInstance.post("/api/lessons/lessons/generate/", data)
  return res.data
}
