import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import toast from "react-hot-toast"
import { useTranslation } from "react-i18next"
import {
  getTeachersApi,
  getTeacherApi,
  createTeacherApi,
  updateTeacherApi,
  deleteTeacherApi,
} from "@/api/teachers"
import type { TeacherCreate, TeacherUpdate } from "@/types/user"

export function useTeachers(params?: { page?: number; search?: string }) {
  return useQuery({
    queryKey: ["teachers", params],
    queryFn: () => getTeachersApi(params),
  })
}

export function useTeacher(id: number) {
  return useQuery({
    queryKey: ["teacher", id],
    queryFn: () => getTeacherApi(id),
    enabled: !!id,
  })
}

export function useCreateTeacher() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: TeacherCreate) => createTeacherApi(data),
    onSuccess: (res: any) => {
      qc.invalidateQueries({ queryKey: ["teachers"] })
      if (res?.email_sent) {
        toast.success(t("toasts.userCreated"))
      } else {
        toast.error(t("toasts.emailNotSent"))
        if (res?.password) {
          toast(`Password: ${res.password}`, { duration: 10000 })
        }
      }
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.detail || t("toasts.failedToCreateUser")
      toast.error(msg)
    },
  })
}

export function useUpdateTeacher() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: TeacherUpdate }) => updateTeacherApi(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["teachers"] })
      toast.success(t("toasts.userUpdated"))
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.detail || t("toasts.failedToUpdateUser")
      toast.error(msg)
    },
  })
}

export function useDeleteTeacher() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => deleteTeacherApi(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["teachers"] })
      toast.success(t("toasts.userDeleted"))
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.detail || t("toasts.failedToDeleteUser")
      toast.error(msg)
    },
  })
}
