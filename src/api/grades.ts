import axiosInstance from "./axios"
import type { Grade, GradeCreate, GradeUpdate, GradesResponse } from "@/types/grade"

export const getGradesApi = async (params?: {
  page?: number
  search?: string
}): Promise<GradesResponse> => {
  const res = await axiosInstance.get("/api/grades/grades/", { params })
  return res.data
}

export const getGradeApi = async (id: number): Promise<Grade> => {
  const res = await axiosInstance.get(`/api/grades/grades/${id}/`)
  return res.data
}

export const createGradeApi = async (data: GradeCreate): Promise<Grade> => {
  const res = await axiosInstance.post("/api/grades/grades/create/", data)
  return res.data
}

export const updateGradeApi = async (id: number, data: GradeUpdate): Promise<Grade> => {
  const res = await axiosInstance.patch(`/api/grades/grades/${id}/update/`, data)
  return res.data
}

export const deleteGradeApi = async (id: number): Promise<void> => {
  await axiosInstance.delete(`/api/grades/grades/${id}/delete/`)
}
