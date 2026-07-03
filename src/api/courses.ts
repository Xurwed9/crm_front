import axiosInstance from "./axios"
import type { Course, CourseCreate, CourseUpdate, CoursesResponse } from "@/types/course"

export const getCoursesApi = async (params?: {
  page?: number
  search?: string
}): Promise<CoursesResponse> => {
  const res = await axiosInstance.get("/api/courses/", { params })
  return res.data
}

export const getCourseApi = async (id: number): Promise<Course> => {
  const res = await axiosInstance.get(`/api/courses/${id}/`)
  return res.data
}

export const createCourseApi = async (data: CourseCreate): Promise<Course> => {
  const res = await axiosInstance.post("/api/courses/create/", data)
  return res.data
}

export const updateCourseApi = async (id: number, data: CourseUpdate): Promise<Course> => {
  const res = await axiosInstance.patch(`/api/courses/${id}/update/`, data)
  return res.data
}

export const deleteCourseApi = async (id: number): Promise<void> => {
  await axiosInstance.delete(`/api/courses/${id}/delete/`)
}
