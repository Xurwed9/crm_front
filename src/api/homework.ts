import axiosInstance from "./axios"
import type {
  Homework,
  HomeworkCreate,
  HomeworkUpdate,
  HomeworksResponse,
  Submission,
  SubmissionCreate,
  SubmissionGrade,
  SubmissionsResponse,
} from "@/types/homework"

export const getHomeworksApi = async (params?: {
  page?: number
  search?: string
}): Promise<HomeworksResponse> => {
  const res = await axiosInstance.get("/api/homework/homeworks/", { params })
  return res.data
}

export const getHomeworkApi = async (id: number): Promise<Homework> => {
  const res = await axiosInstance.get(`/api/homework/homeworks/${id}/`)
  return res.data
}

export const createHomeworkApi = async (data: HomeworkCreate): Promise<Homework> => {
  const res = await axiosInstance.post("/api/homework/homeworks/create/", data)
  return res.data
}

export const updateHomeworkApi = async (id: number, data: HomeworkUpdate): Promise<Homework> => {
  const res = await axiosInstance.patch(`/api/homework/homeworks/${id}/update/`, data)
  return res.data
}

export const deleteHomeworkApi = async (id: number): Promise<void> => {
  await axiosInstance.delete(`/api/homework/homeworks/${id}/delete/`)
}

export const getSubmissionsApi = async (params?: {
  page?: number
}): Promise<SubmissionsResponse> => {
  const res = await axiosInstance.get("/api/homework/submissions/", { params })
  return res.data
}

export const getSubmissionApi = async (id: number): Promise<Submission> => {
  const res = await axiosInstance.get(`/api/homework/submissions/${id}/`)
  return res.data
}

export const createSubmissionApi = async (data: SubmissionCreate): Promise<Submission> => {
  const res = await axiosInstance.post("/api/homework/submissions/create/", data)
  return res.data
}

export const gradeSubmissionApi = async (id: number, data: SubmissionGrade): Promise<Submission> => {
  const res = await axiosInstance.patch(`/api/homework/submissions/${id}/grade/`, data)
  return res.data
}

export const deleteSubmissionApi = async (id: number): Promise<void> => {
  await axiosInstance.delete(`/api/homework/submissions/${id}/delete/`)
}
