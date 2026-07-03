import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import toast from "react-hot-toast"
import { useTranslation } from "react-i18next"
import {
  getUsersApi,
  getUserApi,
  createUserApi,
  updateUserApi,
  changeUserRoleApi,
  deleteUserApi,
} from "@/api/users"
import type { UserCreate, UserUpdate } from "@/types"

export function useUsers(params?: { page?: number; search?: string; role?: string }) {
  return useQuery({
    queryKey: ["users", params],
    queryFn: () => getUsersApi(params),
  })
}

export function useUser(id: number) {
  return useQuery({
    queryKey: ["user", id],
    queryFn: () => getUserApi(id),
    enabled: !!id,
  })
}

export function useCreateUser() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: UserCreate) => createUserApi(data),
    onSuccess: (res: any) => {
      qc.invalidateQueries({ queryKey: ["users"] })
      if (res?.email_sent) {
        toast.success(res?.detail || t("toasts.userCreated"))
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

export function useUpdateUser() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UserUpdate }) => updateUserApi(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["users"] })
      toast.success(t("toasts.userUpdated"))
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.detail || t("toasts.failedToUpdateUser")
      toast.error(msg)
    },
  })
}

export function useChangeUserRole() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, role }: { id: number; role: string }) => changeUserRoleApi(id, role),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["users"] })
      toast.success(t("toasts.roleUpdated"))
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.detail || t("toasts.failedToChangeRole")
      toast.error(msg)
    },
  })
}

export function useDeleteUser() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => deleteUserApi(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["users"] })
      toast.success(t("toasts.userDeleted"))
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.detail || t("toasts.failedToDeleteUser")
      toast.error(msg)
    },
  })
}
