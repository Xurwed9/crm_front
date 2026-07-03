import axiosInstance from "./axios"
import type {
  Organization,
  OrganizationCreate,
  OrganizationUpdate,
  Branch,
  BranchCreate,
  BranchUpdate,
  Room,
  RoomCreate,
  RoomUpdate,
  LessonTime,
  LessonTimeCreate,
  LessonTimeUpdate,
  SMTP,
  SMTPCreate,
  SMTPUpdate,
  TelegramBot,
  TelegramBotCreate,
  TelegramBotUpdate,
  Backup,
  BackupCreate,
  BackupUpdate,
  PaginatedResponse,
} from "@/types/settings"

export const organizationApi = {
  getAll: () =>
    axiosInstance.get<PaginatedResponse<Organization>>("/api/settings/organization/").then((r) => r.data),
  create: (data: OrganizationCreate) => {
    const fd = new FormData()
    fd.append("name", data.name)
    if (data.logo) fd.append("logo", data.logo)
    return axiosInstance.post<Organization>("/api/settings/organization/", fd, {
      headers: { "Content-Type": "multipart/form-data" },
    }).then((r) => r.data)
  },
  update: (id: number, data: OrganizationUpdate) => {
    const fd = new FormData()
    if (data.name) fd.append("name", data.name)
    if (data.logo === null) fd.append("logo", "")
    else if (data.logo) fd.append("logo", data.logo)
    return axiosInstance.patch<Organization>(`/api/settings/organization/${id}/`, fd, {
      headers: { "Content-Type": "multipart/form-data" },
    }).then((r) => r.data)
  },
}

export const branchApi = {
  getAll: (params?: { page?: number; search?: string }) =>
    axiosInstance.get<PaginatedResponse<Branch>>("/api/settings/branches/", { params }).then((r) => r.data),
  getById: (id: number) =>
    axiosInstance.get<Branch>(`/api/settings/branches/${id}/`).then((r) => r.data),
  create: (data: BranchCreate) =>
    axiosInstance.post<Branch>("/api/settings/branches/", data).then((r) => r.data),
  update: (id: number, data: BranchUpdate) =>
    axiosInstance.patch<Branch>(`/api/settings/branches/${id}/`, data).then((r) => r.data),
  delete: (id: number) =>
    axiosInstance.delete(`/api/settings/branches/${id}/`).then((r) => r.data),
}

export const roomApi = {
  getAll: (params?: { page?: number; search?: string }) =>
    axiosInstance.get<PaginatedResponse<Room>>("/api/settings/rooms/", { params }).then((r) => r.data),
  getById: (id: number) =>
    axiosInstance.get<Room>(`/api/settings/rooms/${id}/`).then((r) => r.data),
  create: (data: RoomCreate) =>
    axiosInstance.post<Room>("/api/settings/rooms/", data).then((r) => r.data),
  update: (id: number, data: RoomUpdate) =>
    axiosInstance.patch<Room>(`/api/settings/rooms/${id}/`, data).then((r) => r.data),
  delete: (id: number) =>
    axiosInstance.delete(`/api/settings/rooms/${id}/`).then((r) => r.data),
}

export const lessonTimeApi = {
  getAll: (params?: { page?: number }) =>
    axiosInstance.get<PaginatedResponse<LessonTime>>("/api/settings/lesson-times/", { params }).then((r) => r.data),
  getById: (id: number) =>
    axiosInstance.get<LessonTime>(`/api/settings/lesson-times/${id}/`).then((r) => r.data),
  create: (data: LessonTimeCreate) =>
    axiosInstance.post<LessonTime>("/api/settings/lesson-times/", data).then((r) => r.data),
  update: (id: number, data: LessonTimeUpdate) =>
    axiosInstance.patch<LessonTime>(`/api/settings/lesson-times/${id}/`, data).then((r) => r.data),
  delete: (id: number) =>
    axiosInstance.delete(`/api/settings/lesson-times/${id}/`).then((r) => r.data),
}

export const smtpApi = {
  get: () =>
    axiosInstance.get<SMTP>("/api/settings/smtp/").then((r) => r.data),
  create: (data: SMTPCreate) =>
    axiosInstance.post<SMTP>("/api/settings/smtp/", data).then((r) => r.data),
  update: (data: SMTPUpdate) =>
    axiosInstance.patch<SMTP>("/api/settings/smtp/", data).then((r) => r.data),
  delete: () =>
    axiosInstance.delete("/api/settings/smtp/").then((r) => r.data),
}

export const telegramBotApi = {
  get: () =>
    axiosInstance.get<TelegramBot>("/api/settings/telegram-bot/").then((r) => r.data),
  create: (data: TelegramBotCreate) =>
    axiosInstance.post<TelegramBot>("/api/settings/telegram-bot/", data).then((r) => r.data),
  update: (data: TelegramBotUpdate) =>
    axiosInstance.patch<TelegramBot>("/api/settings/telegram-bot/", data).then((r) => r.data),
  delete: () =>
    axiosInstance.delete("/api/settings/telegram-bot/").then((r) => r.data),
}

export const backupApi = {
  getAll: (params?: { page?: number }) =>
    axiosInstance.get<PaginatedResponse<Backup>>("/api/settings/backups/", { params }).then((r) => r.data),
  getById: (id: number) =>
    axiosInstance.get<Backup>(`/api/settings/backups/${id}/`).then((r) => r.data),
  create: (data: BackupCreate) =>
    axiosInstance.post<Backup>("/api/settings/backups/", data).then((r) => r.data),
  update: (id: number, data: BackupUpdate) =>
    axiosInstance.patch<Backup>(`/api/settings/backups/${id}/`, data).then((r) => r.data),
  delete: (id: number) =>
    axiosInstance.delete(`/api/settings/backups/${id}/`).then((r) => r.data),
}
