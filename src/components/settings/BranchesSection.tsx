import { useState, useEffect, useMemo } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Plus, Pencil, Trash2, Building2, Loader2 } from "lucide-react"
import type { ColumnDef } from "@tanstack/react-table"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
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
import { SettingsTable } from "@/components/settings/SettingsTable"
import { DeleteConfirmDialog } from "@/components/settings/DeleteConfirmDialog"
import { useBranches, useCreateBranch, useUpdateBranch, useDeleteBranch } from "@/hooks/useSettings"
import type { Branch, BranchCreate, BranchUpdate, PaginatedResponse } from "@/types/settings"
import { useTranslation } from "react-i18next"

const PAGE_SIZE = 10

const branchFormSchema = z.object({
  name: z.string().min(1, "Name is required"),
  address: z.string().min(1, "Address is required"),
  phone: z.string().min(1, "Phone is required"),
})

type BranchForm = z.infer<typeof branchFormSchema>

export function BranchesSection() {
  const { t } = useTranslation()
  const [page, setPage] = useState(0)
  const [search, setSearch] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingBranch, setEditingBranch] = useState<Branch | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [deleteBranch, setDeleteBranch] = useState<Branch | null>(null)

  const { data, isLoading } = useBranches({
    page: page + 1,
    ...(debouncedSearch ? { search: debouncedSearch } : {}),
  })
  const createBranch = useCreateBranch()
  const updateBranch = useUpdateBranch()
  const deleteBranchMutation = useDeleteBranch()

  const branches = data?.results ?? []
  const count = data?.count ?? 0
  const pageCount = Math.ceil(count / PAGE_SIZE)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<BranchForm>({
    resolver: zodResolver(branchFormSchema),
    defaultValues: { name: "", address: "", phone: "" },
  })

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search)
      setPage(0)
    }, 400)
    return () => clearTimeout(timer)
  }, [search])

  const handleAdd = () => {
    setEditingBranch(null)
    reset({ name: "", address: "", phone: "" })
    setDialogOpen(true)
  }

  const handleEdit = (branch: Branch) => {
    setEditingBranch(branch)
    reset({
      name: branch.name,
      address: branch.address,
      phone: branch.phone,
    })
    setDialogOpen(true)
  }

  const handleDialogClose = (open: boolean) => {
    setDialogOpen(open)
    if (!open) {
      setEditingBranch(null)
      reset({ name: "", address: "", phone: "" })
    }
  }

  const handleDeleteClick = (branch: Branch) => {
    setDeleteBranch(branch)
    setDeleteDialogOpen(true)
  }

  const handleDeleteConfirm = () => {
    if (!deleteBranch) return
    deleteBranchMutation.mutate(deleteBranch.id, {
      onSuccess: () => {
        setDeleteDialogOpen(false)
        setDeleteBranch(null)
      },
    })
  }

  const onBranchSubmit = (formData: BranchForm) => {
    if (editingBranch) {
      updateBranch.mutate(
        { id: editingBranch.id, data: formData },
        {
          onSuccess: () => {
            setDialogOpen(false)
            setEditingBranch(null)
            reset({ name: "", address: "", phone: "" })
          },
        }
      )
    } else {
      createBranch.mutate(formData, {
        onSuccess: () => {
          setDialogOpen(false)
          reset({ name: "", address: "", phone: "" })
        },
      })
    }
  }

  const isFormPending = createBranch.isPending || updateBranch.isPending

  const columns = useMemo<ColumnDef<Branch>[]>(
    () => [
      {
        accessorKey: "name",
        header: t("settings.branches.name"),
      },
      {
        accessorKey: "address",
        header: t("settings.branches.address"),
      },
      {
        accessorKey: "phone",
        header: t("settings.branches.phone"),
      },
      {
        id: "actions",
        header: () => <span className="sr-only">{t("common.actions")}</span>,
        cell: ({ row }) => (
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => handleEdit(row.original)}
            >
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-[#ff4d6d] hover:text-[#ff4d6d] hover:bg-[#ff4d6d]/10"
              onClick={() => handleDeleteClick(row.original)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ),
      },
    ],
    [t]
  )

  return (
    <>
      <Card className="bg-card/50 backdrop-blur-sm rounded-2xl border border-white/[0.08] shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5 text-[#5b5cf6]" />
            {t("settings.branches.title")}
          </CardTitle>
          <CardDescription>{t("settings.branches.description")}</CardDescription>
        </CardHeader>
        <CardContent>
          <SettingsTable<Branch>
            columns={columns}
            data={branches}
            loading={isLoading}
            searchable
            searchPlaceholder={t("settings.branches.searchPlaceholder")}
            searchValue={search}
            onSearch={setSearch}
            pageCount={pageCount}
            pageIndex={page}
            onPageChange={setPage}
            emptyMessage={t("settings.branches.emptyMessage")}
            toolbar={
              <Button size="sm" onClick={handleAdd}>
                <Plus className="h-4 w-4" />
                {t("settings.branches.add")}
              </Button>
            }
          />
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={handleDialogClose}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editingBranch ? t("settings.branches.editTitle") : t("settings.branches.addTitle")}</DialogTitle>
            <DialogDescription>
              {editingBranch
                ? t("settings.branches.editDescription")
                : t("settings.branches.addDescription")}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onBranchSubmit)}>
            <div className="space-y-4 py-4">
              <Input
                id="branch-name"
                label={t("settings.branches.name")}
                placeholder={t("settings.branches.namePlaceholder")}
                error={errors.name?.message}
                {...register("name")}
              />
              <Input
                id="branch-address"
                label={t("settings.branches.address")}
                placeholder={t("settings.branches.addressPlaceholder")}
                error={errors.address?.message}
                {...register("address")}
              />
              <Input
                id="branch-phone"
                label={t("settings.branches.phone")}
                placeholder={t("settings.branches.phonePlaceholder")}
                error={errors.phone?.message}
                {...register("phone")}
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => handleDialogClose(false)}
                disabled={isFormPending}
              >
                {t("common.cancel")}
              </Button>
              <Button type="submit" disabled={isFormPending}>
                {isFormPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {editingBranch ? t("settings.branches.updating") : t("settings.branches.creating")}
                  </>
                ) : editingBranch ? (
                  t("settings.branches.updateButton")
                ) : (
                  t("settings.branches.createButton")
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <DeleteConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={handleDeleteConfirm}
        loading={deleteBranchMutation.isPending}
        title={t("settings.branches.deleteTitle")}
        description={t("settings.branches.deleteDescription", { name: deleteBranch?.name })}
      />
    </>
  )
}
