import { useState, useMemo, useCallback } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Plus, Pencil, Trash2, Clock } from "lucide-react"
import type { ColumnDef } from "@tanstack/react-table"

import type { LessonTime } from "@/types/settings"
import {
  useLessonTimes,
  useCreateLessonTime,
  useUpdateLessonTime,
  useDeleteLessonTime,
} from "@/hooks/useSettings"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { SettingsTable } from "@/components/settings/SettingsTable"
import { DeleteConfirmDialog } from "@/components/settings/DeleteConfirmDialog"
import { ITEMS_PER_PAGE } from "@/utils/constants"
import { useTranslation } from "react-i18next"

const lessonTimeSchema = z
  .object({
    label: z.string().min(1, "Label is required"),
    start_time: z
      .string()
      .min(1, "Start time is required")
      .regex(/^\d{2}:\d{2}$/, "Must be in HH:MM format"),
    end_time: z
      .string()
      .min(1, "End time is required")
      .regex(/^\d{2}:\d{2}$/, "Must be in HH:MM format"),
  })
  .refine((data) => data.end_time > data.start_time, {
    message: "End time must be after start time",
    path: ["end_time"],
  })

type LessonTimeFormData = z.infer<typeof lessonTimeSchema>

export function LessonTimesSection() {
  const { t } = useTranslation()
  const [page, setPage] = useState(0)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingLessonTime, setEditingLessonTime] =
    useState<LessonTime | null>(null)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deletingId, setDeletingId] = useState<number | null>(null)

  const { data: lessonTimesData, isLoading: lessonTimesLoading } =
    useLessonTimes({ page: page + 1 })
  const createLessonTime = useCreateLessonTime()
  const updateLessonTime = useUpdateLessonTime()
  const deleteLessonTime = useDeleteLessonTime()

  const lessonTimes = useMemo(
    () => lessonTimesData?.results ?? [],
    [lessonTimesData]
  )
  const totalCount = lessonTimesData?.count ?? 0
  const pageCount = useMemo(
    () => Math.ceil(totalCount / ITEMS_PER_PAGE),
    [totalCount]
  )

  const form = useForm<LessonTimeFormData>({
    resolver: zodResolver(lessonTimeSchema),
    defaultValues: { label: "", start_time: "", end_time: "" },
  })

  const openAddDialog = useCallback(() => {
    setEditingLessonTime(null)
    form.reset({ label: "", start_time: "", end_time: "" })
    setDialogOpen(true)
  }, [form])

  const openEditDialog = useCallback(
    (lessonTime: LessonTime) => {
      setEditingLessonTime(lessonTime)
      form.reset({
        label: lessonTime.label,
        start_time: lessonTime.start_time,
        end_time: lessonTime.end_time,
      })
      setDialogOpen(true)
    },
    [form]
  )

  const closeDialog = useCallback(() => {
    setDialogOpen(false)
    setEditingLessonTime(null)
    form.reset({ label: "", start_time: "", end_time: "" })
  }, [form])

  const onSubmit = useCallback(
    (data: LessonTimeFormData) => {
      if (editingLessonTime) {
        updateLessonTime.mutate(
          { id: editingLessonTime.id, data },
          { onSuccess: () => closeDialog() }
        )
      } else {
        createLessonTime.mutate(data, { onSuccess: () => closeDialog() })
      }
    },
    [editingLessonTime, updateLessonTime, createLessonTime, closeDialog]
  )

  const openDeleteDialog = useCallback((id: number) => {
    setDeletingId(id)
    setDeleteOpen(true)
  }, [])

  const handleDelete = useCallback(() => {
    if (deletingId === null) return
    deleteLessonTime.mutate(deletingId, {
      onSuccess: () => {
        setDeleteOpen(false)
        setDeletingId(null)
      },
    })
  }, [deletingId, deleteLessonTime])

  const isPending =
    createLessonTime.isPending || updateLessonTime.isPending

  const columns = useMemo<ColumnDef<LessonTime>[]>(
    () => [
      {
        accessorKey: "label",
        header: t("settings.lessonTimes.label"),
      },
      {
        id: "time",
        header: t("settings.lessonTimes.time"),
        cell: ({ row }) => (
          <span className="text-[#94a3b8]">
            {row.original.start_time} — {row.original.end_time}
          </span>
        ),
      },
      {
        id: "actions",
        header: t("common.actions"),
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => openEditDialog(row.original)}
            >
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => openDeleteDialog(row.original.id)}
            >
              <Trash2 className="h-4 w-4 text-[#ff4d6d]" />
            </Button>
          </div>
        ),
      },
    ],
    [openEditDialog, openDeleteDialog, t]
  )

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between space-y-0">
        <div className="space-y-1.5">
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-[#5b5cf6]" />
            {t("settings.lessonTimes.title")}
          </CardTitle>
          <CardDescription>
            {t("settings.lessonTimes.description")}
          </CardDescription>
        </div>
        <Button onClick={openAddDialog} size="sm">
          <Plus className="h-4 w-4" />
          {t("settings.lessonTimes.add")}
        </Button>
      </CardHeader>
      <CardContent>
        <SettingsTable
          columns={columns}
          data={lessonTimes}
          loading={lessonTimesLoading}
          searchable
          searchPlaceholder={t("settings.lessonTimes.searchPlaceholder")}
          pageCount={pageCount}
          pageIndex={page}
          onPageChange={setPage}
          emptyMessage={t("settings.lessonTimes.emptyMessage")}
        />
      </CardContent>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingLessonTime ? t("settings.lessonTimes.editTitle") : t("settings.lessonTimes.addTitle")}
            </DialogTitle>
            <DialogDescription>
              {editingLessonTime
                ? t("settings.lessonTimes.editDescription")
                : t("settings.lessonTimes.addDescription")}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <Input
              id="label"
              label={t("settings.lessonTimes.label")}
              placeholder={t("settings.lessonTimes.labelPlaceholder")}
              error={form.formState.errors.label?.message}
              {...form.register("label")}
            />
            <Input
              id="start_time"
              label={t("settings.lessonTimes.startTime")}
              type="time"
              error={form.formState.errors.start_time?.message}
              {...form.register("start_time")}
            />
            <Input
              id="end_time"
              label={t("settings.lessonTimes.endTime")}
              type="time"
              error={form.formState.errors.end_time?.message}
              {...form.register("end_time")}
            />
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={closeDialog}
                disabled={isPending}
              >
                {t("common.cancel")}
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending
                  ? t("common.saving")
                  : editingLessonTime
                    ? t("common.update")
                    : t("common.create")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <DeleteConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onConfirm={handleDelete}
        loading={deleteLessonTime.isPending}
        title={t("settings.lessonTimes.deleteTitle")}
        description={t("settings.lessonTimes.deleteDescription")}
      />
    </Card>
  )
}
