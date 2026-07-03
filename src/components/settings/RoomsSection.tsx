import { useState, useMemo, useCallback } from "react"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Plus, Pencil, Trash2, DoorOpen, Users } from "lucide-react"
import type { ColumnDef } from "@tanstack/react-table"

import type { Room, Branch } from "@/types/settings"
import {
  useRooms,
  useCreateRoom,
  useUpdateRoom,
  useDeleteRoom,
  useBranches,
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
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { SettingsTable } from "@/components/settings/SettingsTable"
import { DeleteConfirmDialog } from "@/components/settings/DeleteConfirmDialog"
import { ITEMS_PER_PAGE } from "@/utils/constants"
import { useTranslation } from "react-i18next"

const roomSchema = z.object({
  name: z.string().min(1, "Name is required"),
  capacity: z.coerce
    .number({ message: "Capacity is required" })
    .min(1, "Capacity must be at least 1"),
  branch: z.coerce.number({ message: "Branch is required" }),
})

type RoomFormData = z.infer<typeof roomSchema>

export function RoomsSection() {
  const { t } = useTranslation()
  const [page, setPage] = useState(0)
  const [search, setSearch] = useState("")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingRoom, setEditingRoom] = useState<Room | null>(null)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deletingId, setDeletingId] = useState<number | null>(null)

  const { data: roomsData, isLoading: roomsLoading } = useRooms({
    page: page + 1,
    search,
  })
  const { data: branchesData } = useBranches()
  const createRoom = useCreateRoom()
  const updateRoom = useUpdateRoom()
  const deleteRoom = useDeleteRoom()

  const branches = useMemo(() => branchesData?.results ?? [], [branchesData])
  const rooms = useMemo(() => roomsData?.results ?? [], [roomsData])
  const totalCount = roomsData?.count ?? 0
  const pageCount = useMemo(
    () => Math.ceil(totalCount / ITEMS_PER_PAGE),
    [totalCount]
  )

  const form = useForm<RoomFormData>({
    resolver: zodResolver(roomSchema) as any,
    defaultValues: { name: "", capacity: 0, branch: 0 },
  })

  const openAddDialog = useCallback(() => {
    setEditingRoom(null)
    form.reset({ name: "" })
    setDialogOpen(true)
  }, [form])

  const openEditDialog = useCallback(
    (room: Room) => {
      setEditingRoom(room)
      form.reset({
        name: room.name,
        capacity: room.capacity,
        branch: room.branch,
      })
      setDialogOpen(true)
    },
    [form]
  )

  const closeDialog = useCallback(() => {
    setDialogOpen(false)
    setEditingRoom(null)
    form.reset({ name: "" })
  }, [form])

  const onSubmit = useCallback(
    (data: RoomFormData) => {
      if (editingRoom) {
        updateRoom.mutate(
          { id: editingRoom.id, data },
          { onSuccess: () => closeDialog() }
        )
      } else {
        createRoom.mutate(data, { onSuccess: () => closeDialog() })
      }
    },
    [editingRoom, updateRoom, createRoom, closeDialog]
  )

  const openDeleteDialog = useCallback((id: number) => {
    setDeletingId(id)
    setDeleteOpen(true)
  }, [])

  const handleDelete = useCallback(() => {
    if (deletingId === null) return
    deleteRoom.mutate(deletingId, {
      onSuccess: () => {
        setDeleteOpen(false)
        setDeletingId(null)
      },
    })
  }, [deletingId, deleteRoom])

  const isPending = createRoom.isPending || updateRoom.isPending

  const columns = useMemo<ColumnDef<Room>[]>(
    () => [
      {
        accessorKey: "name",
        header: t("settings.rooms.name"),
      },
      {
        accessorKey: "capacity",
        header: t("settings.rooms.capacity"),
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-[#94a3b8]" />
            <span>{row.original.capacity}</span>
          </div>
        ),
      },
      {
        id: "branch",
        header: t("settings.rooms.branch"),
        cell: ({ row }) => (
          <span className="text-[#94a3b8]">
            {row.original.branch_name ?? "—"}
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
            <DoorOpen className="h-5 w-5 text-[#5b5cf6]" />
            {t("settings.rooms.title")}
          </CardTitle>
          <CardDescription>{t("settings.rooms.description")}</CardDescription>
        </div>
        <Button onClick={openAddDialog} size="sm">
          <Plus className="h-4 w-4" />
          {t("settings.rooms.add")}
        </Button>
      </CardHeader>
      <CardContent>
        <SettingsTable
          columns={columns}
          data={rooms}
          loading={roomsLoading}
          searchable
          searchPlaceholder={t("settings.rooms.searchPlaceholder")}
          searchValue={search}
          onSearch={setSearch}
          pageCount={pageCount}
          pageIndex={page}
          onPageChange={setPage}
          emptyMessage={t("settings.rooms.emptyMessage")}
        />
      </CardContent>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editingRoom ? t("settings.rooms.editTitle") : t("settings.rooms.addTitle")}</DialogTitle>
            <DialogDescription>
              {editingRoom
                ? t("settings.rooms.editDescription")
                : t("settings.rooms.addDescription")}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <Input
              id="name"
              label={t("settings.rooms.name")}
              placeholder={t("settings.rooms.namePlaceholder")}
              error={form.formState.errors.name?.message}
              {...form.register("name")}
            />
            <Input
              id="capacity"
              label={t("settings.rooms.capacity")}
              type="number"
              placeholder={t("settings.rooms.capacityPlaceholder")}
              error={form.formState.errors.capacity?.message}
              {...form.register("capacity")}
            />
            <Controller
              name="branch"
              control={form.control}
              render={({ field }) => (
                <div className="space-y-2">
                  <Label htmlFor="branch">{t("settings.rooms.branch")}</Label>
                  <Select
                    onValueChange={(value) => field.onChange(Number(value))}
                    value={field.value != null ? String(field.value) : ""}
                  >
                    <SelectTrigger id="branch">
                      <SelectValue placeholder={t("settings.rooms.branchPlaceholder")} />
                    </SelectTrigger>
                    <SelectContent>
                      {branches.map((branch) => (
                        <SelectItem
                          key={branch.id}
                          value={branch.id.toString()}
                        >
                          {branch.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {form.formState.errors.branch?.message && (
                    <p className="text-sm text-[#ff4d6d]">
                      {form.formState.errors.branch.message}
                    </p>
                  )}
                </div>
              )}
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
                  : editingRoom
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
        loading={deleteRoom.isPending}
        title={t("settings.rooms.deleteTitle")}
        description={t("settings.rooms.deleteDescription")}
      />
    </Card>
  )
}
