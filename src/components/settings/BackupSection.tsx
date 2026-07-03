import { useState, useMemo } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Plus, Pencil, Trash2, Database, Clock, Calendar, Loader2 } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"
import { useTranslation } from "react-i18next"
import { SettingsTable } from "@/components/settings/SettingsTable"
import { DeleteConfirmDialog } from "@/components/settings/DeleteConfirmDialog"
import { useBackups, useCreateBackup, useUpdateBackup, useDeleteBackup } from "@/hooks/useSettings"
import type { Backup, BackupCreate, BackupUpdate } from "@/types/settings"
import type { ColumnDef } from "@tanstack/react-table"

const backupSchema = z.object({
  schedule: z.string().min(1, "Schedule is required"),
  retention_days: z.coerce.number().min(1, "Retention days must be at least 1"),
  is_enabled: z.boolean(),
})

type BackupForm = z.infer<typeof backupSchema>

const scheduleLabels: Record<string, string> = {
  daily: "settings.backups.daily",
  weekly: "settings.backups.weekly",
  monthly: "settings.backups.monthly",
}

function formatDateTime(dateStr: string | null): string | null {
  if (!dateStr) return null
  try {
    const date = new Date(dateStr)
    return date.toLocaleString()
  } catch {
    return null
  }
}

export function BackupSection() {
  const { t } = useTranslation()
  const [page, setPage] = useState(1)
  const { data, isLoading } = useBackups({ page })
  const createBackup = useCreateBackup()
  const updateBackup = useUpdateBackup()
  const deleteBackup = useDeleteBackup()

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingBackup, setEditingBackup] = useState<Backup | null>(null)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deletingId, setDeletingId] = useState<number | null>(null)

  const isPending = createBackup.isPending || updateBackup.isPending || deleteBackup.isPending

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<BackupForm>({
    resolver: zodResolver(backupSchema) as any,
    defaultValues: {
      schedule: "daily",
      retention_days: 30,
      is_enabled: true,
    },
  })

  const isEnabled = watch("is_enabled")
  const selectedSchedule = watch("schedule")

  const openCreate = () => {
    setEditingBackup(null)
    reset({ schedule: "daily", retention_days: 30, is_enabled: true })
    setDialogOpen(true)
  }

  const openEdit = (backup: Backup) => {
    setEditingBackup(backup)
    reset({
      schedule: backup.schedule,
      retention_days: backup.retention_days,
      is_enabled: backup.is_enabled,
    })
    setDialogOpen(true)
  }

  const onSubmit = (formData: BackupForm) => {
    if (editingBackup) {
      updateBackup.mutate(
        { id: editingBackup.id, data: formData },
        { onSuccess: () => setDialogOpen(false) }
      )
    } else {
      createBackup.mutate(formData, { onSuccess: () => setDialogOpen(false) })
    }
  }

  const confirmDelete = (id: number) => {
    setDeletingId(id)
    setDeleteOpen(true)
  }

  const handleDelete = () => {
    if (deletingId === null) return
    deleteBackup.mutate(deletingId, {
      onSuccess: () => {
        setDeleteOpen(false)
        setDeletingId(null)
      },
    })
  }

  const backups = data?.results ?? []
  const totalCount = data?.count ?? 0
  const pageSize = 10
  const pageCount = Math.ceil(totalCount / pageSize)

  const columns = useMemo<ColumnDef<Backup>[]>(
    () => [
      {
        header: t("settings.backups.schedule"),
        accessorKey: "schedule",
        cell: ({ getValue }) => {
          const val = getValue() as string
          return (
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span>{t(scheduleLabels[val] ?? val)}</span>
            </div>
          )
        },
      },
      {
        header: t("settings.backups.retentionDays"),
        accessorKey: "retention_days",
        cell: ({ getValue }) => {
          const days = getValue() as number
          return (
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <span>{t("settings.backups.daysValue", { days })}</span>
            </div>
          )
        },
      },
      {
        header: t("settings.backups.lastBackup"),
        accessorKey: "last_backup_at",
        cell: ({ getValue }) => {
          const date = getValue() as string | null
          const formatted = formatDateTime(date)
          return <span className="text-muted-foreground">{formatted ?? t("settings.backups.never")}</span>
        },
      },
      {
        header: t("settings.backups.status"),
        accessorKey: "is_enabled",
        cell: ({ getValue }) => {
          const enabled = getValue() as boolean
          return (
            <Badge variant={enabled ? "success" : "secondary"}>
              {enabled ? t("settings.backups.enabled") : t("settings.backups.disabled")}
            </Badge>
          )
        },
      },
      {
        header: t("common.actions"),
        id: "actions",
        cell: ({ row }) => {
          const backup = row.original
          return (
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => openEdit(backup)}
                disabled={isPending}
              >
                <Pencil className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => confirmDelete(backup.id)}
                disabled={isPending}
              >
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
          )
        },
      },
    ],
    [isPending, t]
  )

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Database className="h-5 w-5 text-primary" />
          {t("settings.backups.title")}
        </CardTitle>
        <CardDescription>
          {t("settings.backups.description")}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <SettingsTable
          columns={columns}
          data={backups}
          loading={isLoading}
          emptyMessage={t("settings.backups.emptyMessage")}
          pageCount={pageCount}
          pageIndex={page - 1}
          onPageChange={(p) => setPage(p + 1)}
          toolbar={
            <Button onClick={openCreate} disabled={isPending}>
              <Plus className="mr-2 h-4 w-4" />
              {t("settings.backups.add")}
            </Button>
          }
        />
      </CardContent>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editingBackup ? t("settings.backups.editTitle") : t("settings.backups.addTitle")}</DialogTitle>
            <DialogDescription>
              {editingBackup
                ? t("settings.backups.editDescription")
                : t("settings.backups.addDescription")}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="schedule">{t("settings.backups.schedule")}</Label>
              <Select
                value={selectedSchedule}
                onValueChange={(v) => setValue("schedule", v)}
              >
                <SelectTrigger id="schedule">
                  <SelectValue placeholder={t("settings.backups.selectSchedule")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="daily">{t("settings.backups.daily")}</SelectItem>
                  <SelectItem value="weekly">{t("settings.backups.weekly")}</SelectItem>
                  <SelectItem value="monthly">{t("settings.backups.monthly")}</SelectItem>
                </SelectContent>
              </Select>
              {errors.schedule && (
                <p className="text-sm text-destructive">{errors.schedule.message}</p>
              )}
            </div>

            <Input
              id="retention_days"
              label={t("settings.backups.retentionDays")}
              type="number"
              placeholder={t("settings.backups.retentionDaysPlaceholder")}
              error={errors.retention_days?.message}
              {...register("retention_days")}
              disabled={isPending}
            />

            <div className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#111827] px-4 py-3">
              <div className="space-y-0.5">
                <Label htmlFor="is_enabled">{t("settings.backups.enabled")}</Label>
                <p className="text-xs text-muted-foreground">
                  {isEnabled ? t("settings.backups.activeDescription") : t("settings.backups.pausedDescription")}
                </p>
              </div>
              <Switch
                id="is_enabled"
                checked={isEnabled}
                onCheckedChange={(v) => setValue("is_enabled", v)}
                disabled={isPending}
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
                disabled={isPending}
              >
                {t("common.cancel")}
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {t("common.saving")}
                  </>
                ) : editingBackup ? (
                  t("common.update")
                ) : (
                  t("common.create")
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <DeleteConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onConfirm={handleDelete}
        loading={deleteBackup.isPending}
        title={t("settings.backups.deleteTitle")}
        description={t("settings.backups.deleteDescription")}
      />
    </Card>
  )
}
