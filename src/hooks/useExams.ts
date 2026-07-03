import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import toast from "react-hot-toast"
import { useTranslation } from "react-i18next"
import {
  getExamsApi,
  getExamApi,
  createExamApi,
  updateExamApi,
  deleteExamApi,
  getExamResultsApi,
  getExamResultApi,
  createExamResultApi,
  updateExamResultApi,
  deleteExamResultApi,
} from "@/api/exams"
import type { ExamCreate, ExamUpdate, ExamResultCreate, ExamResultUpdate } from "@/types/exam"

export function useExams(params?: { page?: number; search?: string }) {
  return useQuery({
    queryKey: ["exams", params],
    queryFn: () => getExamsApi(params),
  })
}

export function useExamDetailQuery(id: number) {
  return useQuery({
    queryKey: ["exam", id],
    queryFn: () => getExamApi(id),
    enabled: !!id,
  })
}

export function useCreateExam() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: ExamCreate) => createExamApi(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["exams"] })
      toast.success(t("toasts.examCreated"))
    },
    onError: (err: any) => {
      const data = err?.response?.data
      let msg = t("toasts.failedToCreateExam")
      if (typeof data === "string") msg = data
      else if (data?.detail) msg = data.detail
      else if (typeof data === "object") {
        const firstKey = Object.keys(data)[0]
        const firstVal = data[firstKey]
        msg = Array.isArray(firstVal) ? firstVal[0] : String(firstVal)
      }
      toast.error(msg)
    },
  })
}

export function useUpdateExam() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: ExamUpdate }) => updateExamApi(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["exams"] })
      toast.success(t("toasts.examUpdated"))
    },
    onError: (err: any) => {
      const data = err?.response?.data
      let msg = t("toasts.failedToUpdateExam")
      if (typeof data === "string") msg = data
      else if (data?.detail) msg = data.detail
      else if (typeof data === "object") {
        const firstKey = Object.keys(data)[0]
        const firstVal = data[firstKey]
        msg = Array.isArray(firstVal) ? firstVal[0] : String(firstVal)
      }
      toast.error(msg)
    },
  })
}

export function useDeleteExam() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => deleteExamApi(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["exams"] })
      toast.success(t("toasts.examDeleted"))
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.detail || t("toasts.failedToDeleteExam")
      toast.error(msg)
    },
  })
}

export function useExamResults(params?: { page?: number }) {
  return useQuery({
    queryKey: ["examResults", params],
    queryFn: () => getExamResultsApi(params),
  })
}

export function useExamResultDetailQuery(id: number) {
  return useQuery({
    queryKey: ["examResult", id],
    queryFn: () => getExamResultApi(id),
    enabled: !!id,
  })
}

export function useCreateExamResult() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: ExamResultCreate) => createExamResultApi(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["examResults"] })
      toast.success(t("toasts.resultCreated"))
    },
    onError: (err: any) => {
      const data = err?.response?.data
      let msg = t("toasts.failedToCreateResult")
      if (typeof data === "string") msg = data
      else if (data?.detail) msg = data.detail
      else if (typeof data === "object") {
        const firstKey = Object.keys(data)[0]
        const firstVal = data[firstKey]
        msg = Array.isArray(firstVal) ? firstVal[0] : String(firstVal)
      }
      toast.error(msg)
    },
  })
}

export function useUpdateExamResult() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: ExamResultUpdate }) => updateExamResultApi(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["examResults"] })
      toast.success(t("toasts.resultUpdated"))
    },
    onError: (err: any) => {
      const data = err?.response?.data
      let msg = t("toasts.failedToUpdateResult")
      if (typeof data === "string") msg = data
      else if (data?.detail) msg = data.detail
      else if (typeof data === "object") {
        const firstKey = Object.keys(data)[0]
        const firstVal = data[firstKey]
        msg = Array.isArray(firstVal) ? firstVal[0] : String(firstVal)
      }
      toast.error(msg)
    },
  })
}

export function useDeleteExamResult() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => deleteExamResultApi(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["examResults"] })
      toast.success(t("toasts.resultDeleted"))
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.detail || t("toasts.failedToDeleteResult")
      toast.error(msg)
    },
  })
}
