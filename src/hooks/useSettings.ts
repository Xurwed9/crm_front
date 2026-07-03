import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import toast from "react-hot-toast"
import { useTranslation } from "react-i18next"
import {
  organizationApi,
  branchApi,
  roomApi,
  lessonTimeApi,
  smtpApi,
  telegramBotApi,
  backupApi,
} from "@/api/settings"
import type {
  OrganizationCreate,
  OrganizationUpdate,
  BranchCreate,
  BranchUpdate,
  RoomCreate,
  RoomUpdate,
  LessonTimeCreate,
  LessonTimeUpdate,
  SMTPCreate,
  SMTPUpdate,
  TelegramBotCreate,
  TelegramBotUpdate,
  BackupCreate,
  BackupUpdate,
} from "@/types/settings"

const handleError = (err: unknown, fallbackKey: string, t: (key: string) => string) => {
  const e = err as any
  const data = e?.response?.data
  let msg = t(fallbackKey)
  if (typeof data === "string") msg = data
  else if (data?.detail) msg = data.detail
  else if (typeof data === "object" && data !== null) {
    const key = Object.keys(data)[0]
    const val = data[key]
    msg = Array.isArray(val) ? val[0] : String(val ?? msg)
  }
  toast.error(msg)
}

export function useOrganization() {
  return useQuery({
    queryKey: ["settings", "organization"],
    queryFn: async () => {
      const data = await organizationApi.getAll()
      return data.results?.[0] ?? null
    },
    retry: false,
  })
}

export function useCreateOrganization() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: OrganizationCreate) => organizationApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["settings", "organization"] })
      toast.success(t("toasts.organizationSaved"))
    },
    onError: (err) => handleError(err, "toasts.failedToSaveOrganization", t),
  })
}

export function useUpdateOrganization() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: OrganizationUpdate }) => organizationApi.update(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["settings", "organization"] })
      toast.success(t("toasts.organizationUpdated"))
    },
    onError: (err) => handleError(err, "toasts.failedToUpdateOrganization", t),
  })
}

export function useBranches(params?: { page?: number; search?: string }) {
  return useQuery({
    queryKey: ["settings", "branches", params],
    queryFn: () => branchApi.getAll(params),
  })
}

export function useBranch(id: number) {
  return useQuery({
    queryKey: ["settings", "branches", id],
    queryFn: () => branchApi.getById(id),
    enabled: !!id,
  })
}

export function useCreateBranch() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: BranchCreate) => branchApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["settings", "branches"] })
      toast.success(t("toasts.branchCreated"))
    },
    onError: (err) => handleError(err, "toasts.failedToCreateBranch", t),
  })
}

export function useUpdateBranch() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: BranchUpdate }) => branchApi.update(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["settings", "branches"] })
      toast.success(t("toasts.branchUpdated"))
    },
    onError: (err) => handleError(err, "toasts.failedToUpdateBranch", t),
  })
}

export function useDeleteBranch() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => branchApi.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["settings", "branches"] })
      toast.success(t("toasts.branchDeleted"))
    },
    onError: (err) => handleError(err, "toasts.failedToDeleteBranch", t),
  })
}

export function useRooms(params?: { page?: number; search?: string }) {
  return useQuery({
    queryKey: ["settings", "rooms", params],
    queryFn: () => roomApi.getAll(params),
  })
}

export function useRoom(id: number) {
  return useQuery({
    queryKey: ["settings", "rooms", id],
    queryFn: () => roomApi.getById(id),
    enabled: !!id,
  })
}

export function useCreateRoom() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: RoomCreate) => roomApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["settings", "rooms"] })
      toast.success(t("toasts.roomCreated"))
    },
    onError: (err) => handleError(err, "toasts.failedToCreateRoom", t),
  })
}

export function useUpdateRoom() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: RoomUpdate }) => roomApi.update(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["settings", "rooms"] })
      toast.success(t("toasts.roomUpdated"))
    },
    onError: (err) => handleError(err, "toasts.failedToUpdateRoom", t),
  })
}

export function useDeleteRoom() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => roomApi.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["settings", "rooms"] })
      toast.success(t("toasts.roomDeleted"))
    },
    onError: (err) => handleError(err, "toasts.failedToDeleteRoom", t),
  })
}

export function useLessonTimes(params?: { page?: number }) {
  return useQuery({
    queryKey: ["settings", "lesson-times", params],
    queryFn: () => lessonTimeApi.getAll(params),
  })
}

export function useLessonTime(id: number) {
  return useQuery({
    queryKey: ["settings", "lesson-times", id],
    queryFn: () => lessonTimeApi.getById(id),
    enabled: !!id,
  })
}

export function useCreateLessonTime() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: LessonTimeCreate) => lessonTimeApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["settings", "lesson-times"] })
      toast.success(t("toasts.lessonTimeCreated"))
    },
    onError: (err) => handleError(err, "toasts.failedToCreateLessonTime", t),
  })
}

export function useUpdateLessonTime() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: LessonTimeUpdate }) => lessonTimeApi.update(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["settings", "lesson-times"] })
      toast.success(t("toasts.lessonTimeUpdated"))
    },
    onError: (err) => handleError(err, "toasts.failedToUpdateLessonTime", t),
  })
}

export function useDeleteLessonTime() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => lessonTimeApi.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["settings", "lesson-times"] })
      toast.success(t("toasts.lessonTimeDeleted"))
    },
    onError: (err) => handleError(err, "toasts.failedToDeleteLessonTime", t),
  })
}

export function useSMTP() {
  return useQuery({
    queryKey: ["settings", "smtp"],
    queryFn: () => smtpApi.get(),
    retry: false,
  })
}

export function useCreateSMTP() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: SMTPCreate) => smtpApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["settings", "smtp"] })
      toast.success(t("toasts.smtpSaved"))
    },
    onError: (err) => handleError(err, "toasts.failedToSaveSmtp", t),
  })
}

export function useUpdateSMTP() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: SMTPUpdate) => smtpApi.update(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["settings", "smtp"] })
      toast.success(t("toasts.smtpUpdated"))
    },
    onError: (err) => handleError(err, "toasts.failedToUpdateSmtp", t),
  })
}

export function useDeleteSMTP() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: () => smtpApi.delete(),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["settings", "smtp"] })
      toast.success(t("toasts.smtpDeleted"))
    },
    onError: (err) => handleError(err, "toasts.failedToDeleteSmtp", t),
  })
}

export function useTelegramBot() {
  return useQuery({
    queryKey: ["settings", "telegram-bot"],
    queryFn: () => telegramBotApi.get(),
    retry: false,
  })
}

export function useCreateTelegramBot() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: TelegramBotCreate) => telegramBotApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["settings", "telegram-bot"] })
      toast.success(t("toasts.telegramBotSaved"))
    },
    onError: (err) => handleError(err, "toasts.failedToSaveTelegramBot", t),
  })
}

export function useUpdateTelegramBot() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: TelegramBotUpdate) => telegramBotApi.update(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["settings", "telegram-bot"] })
      toast.success(t("toasts.telegramBotUpdated"))
    },
    onError: (err) => handleError(err, "toasts.failedToUpdateTelegramBot", t),
  })
}

export function useDeleteTelegramBot() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: () => telegramBotApi.delete(),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["settings", "telegram-bot"] })
      toast.success(t("toasts.telegramBotDeleted"))
    },
    onError: (err) => handleError(err, "toasts.failedToDeleteTelegramBot", t),
  })
}

export function useBackups(params?: { page?: number }) {
  return useQuery({
    queryKey: ["settings", "backups", params],
    queryFn: () => backupApi.getAll(params),
  })
}

export function useBackup(id: number) {
  return useQuery({
    queryKey: ["settings", "backups", id],
    queryFn: () => backupApi.getById(id),
    enabled: !!id,
  })
}

export function useCreateBackup() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: BackupCreate) => backupApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["settings", "backups"] })
      toast.success(t("toasts.backupCreated"))
    },
    onError: (err) => handleError(err, "toasts.failedToCreateBackup", t),
  })
}

export function useUpdateBackup() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: BackupUpdate }) => backupApi.update(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["settings", "backups"] })
      toast.success(t("toasts.backupUpdated"))
    },
    onError: (err) => handleError(err, "toasts.failedToUpdateBackup", t),
  })
}

export function useDeleteBackup() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => backupApi.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["settings", "backups"] })
      toast.success(t("toasts.backupDeleted"))
    },
    onError: (err) => handleError(err, "toasts.failedToDeleteBackup", t),
  })
}
