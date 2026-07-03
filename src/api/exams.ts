import axiosInstance from "./axios"
import type {
  Exam,
  ExamCreate,
  ExamUpdate,
  ExamsResponse,
  ExamResult,
  ExamResultCreate,
  ExamResultUpdate,
  ExamResultsResponse,
} from "@/types/exam"

export const getExamsApi = async (params?: {
  page?: number
  search?: string
}): Promise<ExamsResponse> => {
  const res = await axiosInstance.get("/api/exams/exams/", { params })
  return res.data
}

export const getExamApi = async (id: number): Promise<Exam> => {
  const res = await axiosInstance.get(`/api/exams/exams/${id}/`)
  return res.data
}

export const createExamApi = async (data: ExamCreate): Promise<Exam> => {
  const res = await axiosInstance.post("/api/exams/exams/create/", data)
  return res.data
}

export const updateExamApi = async (id: number, data: ExamUpdate): Promise<Exam> => {
  const res = await axiosInstance.patch(`/api/exams/exams/${id}/update/`, data)
  return res.data
}

export const deleteExamApi = async (id: number): Promise<void> => {
  await axiosInstance.delete(`/api/exams/exams/${id}/delete/`)
}

export const getExamResultsApi = async (params?: {
  page?: number
}): Promise<ExamResultsResponse> => {
  const res = await axiosInstance.get("/api/exams/results/", { params })
  return res.data
}

export const getExamResultApi = async (id: number): Promise<ExamResult> => {
  const res = await axiosInstance.get(`/api/exams/results/${id}/`)
  return res.data
}

export const createExamResultApi = async (data: ExamResultCreate): Promise<ExamResult> => {
  const res = await axiosInstance.post("/api/exams/results/create/", data)
  return res.data
}

export const updateExamResultApi = async (id: number, data: ExamResultUpdate): Promise<ExamResult> => {
  const res = await axiosInstance.patch(`/api/exams/results/${id}/update/`, data)
  return res.data
}

export const deleteExamResultApi = async (id: number): Promise<void> => {
  await axiosInstance.delete(`/api/exams/results/${id}/delete/`)
}
