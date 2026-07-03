import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import toast from "react-hot-toast"
import { useTranslation } from "react-i18next"
import {
  getStudentsApi,
  createStudentApi,
  updateStudentApi,
  deleteStudentApi,
} from "@/api/students"
import type { StudentCreate, StudentUpdate } from "@/types/user"

export function useStudents(params?: { page?: number; search?: string }) {
  return useQuery({
    queryKey: ["students", params],
    queryFn: () => getStudentsApi(params),
  })
}

export function useCreateStudent() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: StudentCreate) => createStudentApi(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["students"] })
      toast.success(t("toasts.studentCreated"))
    },
    onError: (err: any) => {
      const data = err?.response?.data
      let msg = t("toasts.failedToCreateStudent")
      if (typeof data === "string") msg = data
      else if (typeof data === "object") {
        const firstKey = Object.keys(data)[0]
        const firstVal = data[firstKey]
        msg = Array.isArray(firstVal) ? firstVal[0] : String(firstVal)
      }
      toast.error(msg)
    },
  })
}

export function useUpdateStudent() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: StudentUpdate }) => updateStudentApi(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["students"] })
      toast.success(t("toasts.studentUpdated"))
    },
    onError: (err: any) => {
      const data = err?.response?.data
      let msg = t("toasts.failedToUpdateStudent")
      if (typeof data === "string") msg = data
      else if (typeof data === "object") {
        const firstKey = Object.keys(data)[0]
        const firstVal = data[firstKey]
        msg = Array.isArray(firstVal) ? firstVal[0] : String(firstVal)
      }
      toast.error(msg)
    },
  })
}

export function useDeleteStudent() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => deleteStudentApi(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["students"] })
      toast.success(t("toasts.studentDeleted"))
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.detail || t("toasts.failedToDeleteStudent")
      toast.error(msg)
    },
  })
}
