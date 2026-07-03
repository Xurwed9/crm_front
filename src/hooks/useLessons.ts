import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import toast from "react-hot-toast"
import { useTranslation } from "react-i18next"
import {
  getLessonsApi,
  getLessonApi,
  createLessonApi,
  updateLessonApi,
  deleteLessonApi,
  generateLessonsApi,
} from "@/api/lessons"
import type { LessonCreate, LessonUpdate, GeneratePayload } from "@/types/lesson"

export function useLessons(params?: { page?: number; search?: string; date_from?: string; date_to?: string }) {
  return useQuery({
    queryKey: ["lessons", params],
    queryFn: () => getLessonsApi(params),
  })
}

export function useLessonDetailQuery(id: number) {
  return useQuery({
    queryKey: ["lesson", id],
    queryFn: () => getLessonApi(id),
    enabled: !!id,
  })
}

export function useCreateLesson() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: LessonCreate) => createLessonApi(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["lessons"] })
      toast.success(t("toasts.lessonCreated"))
    },
    onError: (err: any) => {
      const data = err?.response?.data
      let msg = t("toasts.failedToCreateLesson")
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

export function useUpdateLesson() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: LessonUpdate }) => updateLessonApi(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["lessons"] })
      toast.success(t("toasts.lessonUpdated"))
    },
    onError: (err: any) => {
      const data = err?.response?.data
      let msg = t("toasts.failedToUpdateLesson")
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

export function useDeleteLesson() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => deleteLessonApi(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["lessons"] })
      toast.success(t("toasts.lessonDeleted"))
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.detail || t("toasts.failedToDeleteLesson")
      toast.error(msg)
    },
  })
}

export function useGenerateLessons() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: GeneratePayload) => generateLessonsApi(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["lessons"] })
      toast.success(t("toasts.lessonsGenerated"))
    },
    onError: (err: any) => {
      const data = err?.response?.data
      let msg = t("toasts.failedToGenerateLessons")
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
