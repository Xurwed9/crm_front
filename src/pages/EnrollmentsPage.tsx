import { useTranslation } from "react-i18next"
import { useState } from "react"
import { motion } from "framer-motion"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import {
  Search,
  Plus,
  Users,
  BookOpen,
  Eye,
  Edit,
  Trash2,
  Loader2,
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { Skeleton } from "@/components/ui/skeleton"
import { useGroups, useCreateGroup, useUpdateGroup, useDeleteGroup } from "@/hooks/useGroups"
import { useCourses } from "@/hooks/useCourses"
import { useStudents } from "@/hooks/useStudents"
import type { Enrollment, EnrollmentDetail } from "@/types/enrollment"

const enrollmentSchema = z.object({
  name: z.string().min(1, "Group name is required"),
  course: z.string().min(1, "Course is required"),
  teacher: z.string().min(1, "Teacher is required"),
  students: z.array(z.string()).optional(),
  schedule: z.string().min(1, "Schedule is required"),
  room: z.string().optional().or(z.literal("")),
  max_students: z.string().refine((v) => !isNaN(Number(v)) && Number(v) > 0, "Must be a positive number"),
  start_date: z.string().min(1, "Start date is required"),
  end_date: z.string().min(1, "End date is required"),
  status: z.string().optional(),
})

type EnrollmentForm = z.infer<typeof enrollmentSchema>

const statusColors: Record<string, "secondary" | "success" | "destructive" | "default"> = {
  active: "success",
  finished: "secondary",
  closed: "destructive",
}

export function EnrollmentsPage() {
  const { t } = useTranslation()
  const [search, setSearch] = useState("")
  const [selected, setSelected] = useState<Enrollment | EnrollmentDetail | null>(null)
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [showDetailDialog, setShowDetailDialog] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)

  const { data: groups, isLoading } = useGroups()
  const { data: coursesData } = useCourses()
  const { data: studentsData } = useStudents()

  const createGroup = useCreateGroup()
  const updateGroup = useUpdateGroup()
  const deleteGroup = useDeleteGroup()

  const courses = coursesData?.results ?? []
  const students = studentsData?.results ?? []

  const filtered = (groups?.results ?? []).filter((g: Enrollment) =>
    !search || g.name.toLowerCase().includes(search.toLowerCase()) || g.course.toLowerCase().includes(search.toLowerCase())
  )

  const createForm = useForm<EnrollmentForm>({
    resolver: zodResolver(enrollmentSchema),
    defaultValues: { status: "active", max_students: "20" },
  })

  const editForm = useForm<EnrollmentForm>({
    resolver: zodResolver(enrollmentSchema),
  })

  const handleCreate = (data: EnrollmentForm) => {
    const payload = { ...data, max_students: Number(data.max_students), room: data.room || "" }
    createGroup.mutate(payload,
      {
        onSuccess: () => {
          setShowCreateDialog(false)
          createForm.reset()
        },
      },
    )
  }

  const openEdit = (group: Enrollment) => {
    setSelected(group)
    editForm.reset({
      name: group.name,
      course: group.course,
      teacher: group.teacher || "",
      schedule: "",
      room: "",
      max_students: "20",
      start_date: "",
      end_date: "",
      status: group.status,
    })
    setShowEditDialog(true)
  }

  const handleEdit = (data: EnrollmentForm) => {
    if (!selected) return
    const payload = { ...data, max_students: Number(data.max_students), room: data.room || "" }
    updateGroup.mutate(
      { id: selected.id, data: payload },
      { onSuccess: () => { setShowEditDialog(false); setSelected(null) } },
    )
  }

  const openDetail = (group: Enrollment) => {
    setSelected(group)
    setShowDetailDialog(true)
  }

  const openDelete = (group: Enrollment) => {
    setSelected(group)
    setShowDeleteDialog(true)
  }

  const handleDelete = () => {
    if (!selected) return
    deleteGroup.mutate(selected.id, {
      onSuccess: () => { setShowDeleteDialog(false); setSelected(null) },
    })
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{t("enrollments.title")}</h1>
          <p className="text-muted-foreground">{t("enrollments.subtitle")}</p>
        </div>
        <Button onClick={() => setShowCreateDialog(true)}>
          <Plus className="mr-2 h-4 w-4" />
          {t("enrollments.newEnrollment")}
        </Button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder={t("enrollments.searchPlaceholder")}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9 max-w-sm"
        />
      </div>

      {/* Groups Grid */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={{
          hidden: { opacity: 0 },
          visible: { transition: { staggerChildren: 0.06 } },
        }}
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        {isLoading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="overflow-hidden">
              <CardContent className="p-5 space-y-3">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-4 w-2/3" />
              </CardContent>
            </Card>
          ))
        ) : filtered.length === 0 ? (
          <div className="col-span-full text-center py-12">
            <Users className="mx-auto h-12 w-12 text-muted-foreground/50" />
            <p className="mt-4 text-muted-foreground">{t("enrollments.noEnrollments")}</p>
          </div>
        ) : (
          filtered.map((group) => (
            <motion.div
              key={group.id}
              variants={{
                hidden: { opacity: 0, y: 20 },
                visible: { opacity: 1, y: 0 },
              }}
            >
              <Card className="group overflow-hidden hover:shadow-lg transition-all duration-300 h-full">
                <CardContent className="p-5 flex flex-col h-full">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-base truncate">{group.name}</h3>
                      <div className="flex items-center gap-1.5 text-sm text-muted-foreground mt-1">
                        <BookOpen className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{group.course}</span>
                      </div>
                    </div>
                    <Badge variant={statusColors[group.status] || "default"} className="ml-2 shrink-0">
                      {group.status_display}
                    </Badge>
                  </div>

                  {group.teacher && (
                    <p className="text-sm text-muted-foreground mt-auto pt-3 border-t">
                      {t("enrollments.teacher")}: <span className="font-medium text-foreground">{group.teacher}</span>
                    </p>
                  )}

                  <div className="flex items-center gap-1 mt-3">
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openDetail(group)}>
                            <Eye className="h-4 w-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>{t("enrollments.viewDetails")}</TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(group)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>{t("enrollments.edit")}</TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => openDelete(group)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>{t("enrollments.delete")}</TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))
        )}
      </motion.div>

      {/* Create Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>New Enrollment</DialogTitle>
            <DialogDescription>Create a new course group</DialogDescription>
          </DialogHeader>
          <form onSubmit={createForm.handleSubmit(handleCreate)} className="space-y-4">
            <Input label="Group Name *" error={createForm.formState.errors.name?.message} {...createForm.register("name")} />

            <div className="space-y-2">
              <label className="text-sm font-medium">Course *</label>
              <select className="flex w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" {...createForm.register("course")}>
                <option value="">Select course</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
              {createForm.formState.errors.course && (
                <p className="text-sm text-destructive">{createForm.formState.errors.course.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Teacher Full Name *</label>
              <Input placeholder="e.g. John Doe" error={createForm.formState.errors.teacher?.message} {...createForm.register("teacher")} />
              <p className="text-xs text-muted-foreground">Enter teacher&apos;s first and last name</p>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Students</label>
              <div className="max-h-32 overflow-y-auto border rounded-lg p-2 space-y-1">
                {students.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No students available</p>
                ) : (
                  students.map((s: { id: number; first_name: string; last_name: string; username?: string }) => {
                    const fullName = `${s.first_name} ${s.last_name}`.trim()
                    return (
                      <label key={s.id} className="flex items-center gap-2 text-sm cursor-pointer hover:bg-accent rounded px-2 py-1">
                        <input
                          type="checkbox"
                          value={fullName}
                          {...createForm.register("students")}
                          className="rounded"
                        />
                        {fullName || s.username}
                      </label>
                    )
                  })
                )}
              </div>
            </div>

            <Input label="Schedule * (e.g. Mon Wed Fri 18:00-20:00)" error={createForm.formState.errors.schedule?.message} {...createForm.register("schedule")} />
            <Input label="Room" error={createForm.formState.errors.room?.message} {...createForm.register("room")} />
            <Input label="Max Students *" type="number" error={createForm.formState.errors.max_students?.message} {...createForm.register("max_students")} />

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Start Date *</label>
                <input type="date" className="flex w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" {...createForm.register("start_date")} />
                {createForm.formState.errors.start_date && (
                  <p className="text-sm text-destructive">{createForm.formState.errors.start_date.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">End Date *</label>
                <input type="date" className="flex w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" {...createForm.register("end_date")} />
                {createForm.formState.errors.end_date && (
                  <p className="text-sm text-destructive">{createForm.formState.errors.end_date.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Status</label>
              <select className="flex w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" {...createForm.register("status")}>
                <option value="active">Active</option>
                <option value="finished">Finished</option>
                <option value="closed">Closed</option>
              </select>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowCreateDialog(false)}>Cancel</Button>
              <Button type="submit" disabled={createGroup.isPending}>
                {createGroup.isPending ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Creating...</> : "Create"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Enrollment</DialogTitle>
            <DialogDescription>Update group information</DialogDescription>
          </DialogHeader>
          <form onSubmit={editForm.handleSubmit(handleEdit)} className="space-y-4">
            <Input label="Group Name *" error={editForm.formState.errors.name?.message} {...editForm.register("name")} />

            <div className="space-y-2">
              <label className="text-sm font-medium">Course *</label>
              <select className="flex w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" {...editForm.register("course")}>
                <option value="">Select course</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
              {editForm.formState.errors.course && (
                <p className="text-sm text-destructive">{editForm.formState.errors.course.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Teacher Full Name *</label>
              <Input placeholder="e.g. John Doe" error={editForm.formState.errors.teacher?.message} {...editForm.register("teacher")} />
              <p className="text-xs text-muted-foreground">Enter teacher&apos;s first and last name</p>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Students</label>
              <div className="max-h-32 overflow-y-auto border rounded-lg p-2 space-y-1">
                {students.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No students available</p>
                ) : (
                  students.map((s) => {
                    const fullName = `${s.first_name} ${s.last_name}`.trim()
                    return (
                      <label key={s.id} className="flex items-center gap-2 text-sm cursor-pointer hover:bg-accent rounded px-2 py-1">
                        <input
                          type="checkbox"
                          value={fullName}
                          {...editForm.register("students")}
                          className="rounded"
                        />
                        {fullName || s.username}
                      </label>
                    )
                  })
                )}
              </div>
            </div>

            <Input label="Schedule *" error={editForm.formState.errors.schedule?.message} {...editForm.register("schedule")} />
            <Input label="Room" error={editForm.formState.errors.room?.message} {...editForm.register("room")} />
            <Input label="Max Students *" type="number" error={editForm.formState.errors.max_students?.message} {...editForm.register("max_students")} />

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Start Date *</label>
                <input type="date" className="flex w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" {...editForm.register("start_date")} />
                {editForm.formState.errors.start_date && (
                  <p className="text-sm text-destructive">{editForm.formState.errors.start_date.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">End Date *</label>
                <input type="date" className="flex w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" {...editForm.register("end_date")} />
                {editForm.formState.errors.end_date && (
                  <p className="text-sm text-destructive">{editForm.formState.errors.end_date.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Status</label>
              <select className="flex w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" {...editForm.register("status")}>
                <option value="active">Active</option>
                <option value="finished">Finished</option>
                <option value="closed">Closed</option>
              </select>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowEditDialog(false)}>Cancel</Button>
              <Button type="submit" disabled={updateGroup.isPending}>
                {updateGroup.isPending ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Saving...</> : "Save"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Detail Dialog */}
      <Dialog open={showDetailDialog} onOpenChange={setShowDetailDialog}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-xl">{selected?.name}</DialogTitle>
          </DialogHeader>
          {selected && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider">Status</p>
                  <Badge variant={statusColors[selected.status] || "default"}>{selected.status_display}</Badge>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider">Course</p>
                  <p className="font-medium">{selected.course}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider">Teacher</p>
                  <p className="font-medium">{selected.teacher || "Not assigned"}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider">Group ID</p>
                  <p className="font-medium">#{selected.id}</p>
                </div>
              </div>
            </motion.div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete Enrollment</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete <strong>{selected?.name}</strong>? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={deleteGroup.isPending}>
              {deleteGroup.isPending ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Deleting...</> : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  )
}
