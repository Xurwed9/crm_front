import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import toast from "react-hot-toast"
import { useTranslation } from "react-i18next"
import {
  getGradesApi,
  getGradeApi,
  createGradeApi,
  updateGradeApi,
  deleteGradeApi,
} from "@/api/grades"
import type { GradeCreate, GradeUpdate } from "@/types/grade"

export function useGrades(params?: { page?: number; search?: string }) {
  return useQuery({
    queryKey: ["grades", params],
    queryFn: () => getGradesApi(params),
  })
}

export function useGradeDetailQuery(id: number) {
  return useQuery({
    queryKey: ["grade", id],
    queryFn: () => getGradeApi(id),
    enabled: !!id,
  })
}

export function useCreateGrade() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: GradeCreate) => createGradeApi(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["grades"] })
      toast.success(t("toasts.gradeCreated"))
    },
    onError: (err: any) => {
      const data = err?.response?.data
      let msg = t("toasts.failedToCreateGrade")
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

export function useUpdateGrade() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: GradeUpdate }) => updateGradeApi(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["grades"] })
      toast.success(t("toasts.gradeUpdated"))
    },
    onError: (err: any) => {
      const data = err?.response?.data
      let msg = t("toasts.failedToUpdateGrade")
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

export function useDeleteGrade() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => deleteGradeApi(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["grades"] })
      toast.success(t("toasts.gradeDeleted"))
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.detail || t("toasts.failedToDeleteGrade")
      toast.error(msg)
    },
  })
}
