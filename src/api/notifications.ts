import axiosInstance from "./axios"
import type {
  NotificationLog, NotificationLogsResponse,
  NotificationSend, NotificationSettings,
} from "@/types/notifications"

export const getNotificationLogsApi = async (params?: {
  page?: number
  search?: string
  channel?: string
  status?: string
  event_type?: string
}): Promise<NotificationLogsResponse> => {
  const res = await axiosInstance.get("/api/notifications/logs/", { params })
  return res.data
}

export const getNotificationLogApi = async (id: number): Promise<NotificationLog> => {
  const res = await axiosInstance.get(`/api/notifications/logs/${id}/`)
  return res.data
}

export const deleteNotificationLogApi = async (id: number): Promise<void> => {
  await axiosInstance.delete(`/api/notifications/logs/${id}/delete/`)
}

export const sendNotificationApi = async (data: NotificationSend): Promise<NotificationLog> => {
  const res = await axiosInstance.post("/api/notifications/send/", data)
  return res.data
}

export const getNotificationSettingsApi = async (): Promise<NotificationSettings> => {
  const res = await axiosInstance.get("/api/notifications/settings/")
  return res.data
}

export const updateNotificationSettingsApi = async (data: NotificationSettings): Promise<NotificationSettings> => {
  const res = await axiosInstance.patch("/api/notifications/settings/", data)
  return res.data
}
