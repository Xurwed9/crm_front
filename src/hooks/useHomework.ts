import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import toast from "react-hot-toast"
import { useTranslation } from "react-i18next"
import {
  getHomeworksApi,
  getHomeworkApi,
  createHomeworkApi,
  updateHomeworkApi,
  deleteHomeworkApi,
  getSubmissionsApi,
  getSubmissionApi,
  createSubmissionApi,
  gradeSubmissionApi,
  deleteSubmissionApi,
} from "@/api/homework"
import type { HomeworkCreate, HomeworkUpdate, SubmissionCreate, SubmissionGrade } from "@/types/homework"

export function useHomeworks(params?: { page?: number; search?: string }) {
  return useQuery({
    queryKey: ["homeworks", params],
    queryFn: () => getHomeworksApi(params),
  })
}

export function useHomeworkDetailQuery(id: number) {
  return useQuery({
    queryKey: ["homework", id],
    queryFn: () => getHomeworkApi(id),
    enabled: !!id,
  })
}

export function useCreateHomework() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: HomeworkCreate) => createHomeworkApi(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["homeworks"] })
      toast.success(t("toasts.homeworkCreated"))
    },
    onError: (err: any) => {
      const data = err?.response?.data
      let msg = t("toasts.failedToCreateHomework")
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

export function useUpdateHomework() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: HomeworkUpdate }) => updateHomeworkApi(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["homeworks"] })
      toast.success(t("toasts.homeworkUpdated"))
    },
    onError: (err: any) => {
      const data = err?.response?.data
      let msg = t("toasts.failedToUpdateHomework")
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

export function useDeleteHomework() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => deleteHomeworkApi(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["homeworks"] })
      toast.success(t("toasts.homeworkDeleted"))
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.detail || t("toasts.failedToDeleteHomework")
      toast.error(msg)
    },
  })
}

export function useSubmissions(params?: { page?: number }) {
  return useQuery({
    queryKey: ["submissions", params],
    queryFn: () => getSubmissionsApi(params),
  })
}

export function useSubmissionDetailQuery(id: number) {
  return useQuery({
    queryKey: ["submission", id],
    queryFn: () => getSubmissionApi(id),
    enabled: !!id,
  })
}

export function useCreateSubmission() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: SubmissionCreate) => createSubmissionApi(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["submissions"] })
      toast.success(t("toasts.submissionCreated"))
    },
    onError: (err: any) => {
      const data = err?.response?.data
      let msg = t("toasts.failedToSubmit")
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

export function useGradeSubmission() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: SubmissionGrade }) => gradeSubmissionApi(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["submissions"] })
      toast.success(t("toasts.submissionGraded"))
    },
    onError: (err: any) => {
      const data = err?.response?.data
      let msg = t("toasts.failedToGradeSubmission")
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

export function useDeleteSubmission() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => deleteSubmissionApi(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["submissions"] })
      toast.success(t("toasts.submissionDeleted"))
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.detail || t("toasts.failedToDeleteSubmission")
      toast.error(msg)
    },
  })
}
