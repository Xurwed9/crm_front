import axiosInstance from "./axios"
import type { JournalDetail, JournalComment, JournalCommentCreate, JournalListResponse } from "@/types/journal"

export const getJournalApi = async (id: number): Promise<JournalDetail> => {
  const res = await axiosInstance.get(`/api/journal/${id}/`)
  return res.data
}

export const getJournalListApi = async (params: {
  group_id: number
  date_from?: string
  date_to?: string
}): Promise<JournalListResponse> => {
  const res = await axiosInstance.get("/api/journal/list/", { params })
  return res.data
}

export const getJournalCommentsApi = async (journalId: number): Promise<JournalComment[]> => {
  const res = await axiosInstance.get(`/api/journal/${journalId}/comments/`)
  return res.data
}

export const createJournalCommentApi = async (journalId: number, data: JournalCommentCreate): Promise<JournalComment> => {
  const res = await axiosInstance.post(`/api/journal/${journalId}/comments/create/`, data)
  return res.data
}

export const updateJournalCommentApi = async (journalId: number, commentId: number, data: JournalCommentCreate): Promise<JournalComment> => {
  const res = await axiosInstance.patch(`/api/journal/${journalId}/comments/${commentId}/update/`, data)
  return res.data
}

export const deleteJournalCommentApi = async (journalId: number, commentId: number): Promise<void> => {
  await axiosInstance.delete(`/api/journal/${journalId}/comments/${commentId}/delete/`)
}
