import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import toast from "react-hot-toast"
import { useTranslation } from "react-i18next"
import {
  getGroupsApi,
  getGroupApi,
  createGroupApi,
  updateGroupApi,
  deleteGroupApi,
} from "@/api/groups"
import type { GroupCreate, GroupUpdate } from "@/types/group"

export function useGroups(params?: { page?: number; search?: string }) {
  return useQuery({
    queryKey: ["groups", params],
    queryFn: () => getGroupsApi(params),
  })
}

export function useGroupDetailQuery(id: number) {
  return useQuery({
    queryKey: ["group", id],
    queryFn: () => getGroupApi(id),
    enabled: !!id,
  })
}

export function useCreateGroup() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: GroupCreate) => createGroupApi(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["groups"] })
      toast.success(t("toasts.groupCreated"))
    },
    onError: (err: any) => {
      const data = err?.response?.data
      let msg = t("toasts.failedToCreateGroup")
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

export function useUpdateGroup() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: GroupUpdate }) => updateGroupApi(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["groups"] })
      toast.success(t("toasts.groupUpdated"))
    },
    onError: (err: any) => {
      const data = err?.response?.data
      let msg = t("toasts.failedToUpdateGroup")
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

export function useDeleteGroup() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => deleteGroupApi(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["groups"] })
      toast.success(t("toasts.groupDeleted"))
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.detail || t("toasts.failedToDeleteGroup")
      toast.error(msg)
    },
  })
}
