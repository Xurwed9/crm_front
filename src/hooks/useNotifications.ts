import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import toast from "react-hot-toast"
import { useTranslation } from "react-i18next"
import {
  getNotificationLogsApi, getNotificationLogApi,
  deleteNotificationLogApi, sendNotificationApi,
  getNotificationSettingsApi, updateNotificationSettingsApi,
} from "@/api/notifications"
import type { NotificationSend, NotificationSettings } from "@/types/notifications"

export function useNotificationLogs(
  params?: {
    page?: number
    search?: string
    channel?: string
    status?: string
    event_type?: string
  },
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: ["notificationLogs", params],
    queryFn: () => getNotificationLogsApi(params),
    enabled: options?.enabled,
  })
}

export function useNotificationLogDetailQuery(id: number) {
  return useQuery({
    queryKey: ["notificationLog", id],
    queryFn: () => getNotificationLogApi(id),
    enabled: !!id,
  })
}

export function useDeleteNotificationLog() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => deleteNotificationLogApi(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["notificationLogs"] })
      toast.success(t("toasts.notificationDeleted"))
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.detail || t("toasts.failedToDeleteNotification")
      toast.error(msg)
    },
  })
}

export function useSendNotification() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: NotificationSend) => sendNotificationApi(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["notificationLogs"] })
      toast.success(t("toasts.notificationSent"))
    },
    onError: (err: any) => {
      const data = err?.response?.data
      let msg = t("toasts.failedToSendNotification")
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

export function useNotificationSettings() {
  return useQuery({
    queryKey: ["notificationSettings"],
    queryFn: () => getNotificationSettingsApi(),
  })
}

export function useUpdateNotificationSettings() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: NotificationSettings) => updateNotificationSettingsApi(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["notificationSettings"] })
      toast.success(t("toasts.settingsUpdated"))
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.detail || t("toasts.failedToUpdateSettings")
      toast.error(msg)
    },
  })
}
