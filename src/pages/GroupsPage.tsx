import { useTranslation } from "react-i18next"
import { useState, useMemo, useEffect } from "react"
import { useAuthStore } from "@/store/authStore"
import { motion, AnimatePresence } from "framer-motion"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import {
  Search,
  Plus,
  Edit,
  Trash2,
  Eye,
  Loader2,
  Users,
  BookOpen,
  User,
  Calendar,
  Clock,
  DoorOpen,
  X,
  Layers,
  AlertTriangle,
  CheckCircle2,
  Ban,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"
import { ITEMS_PER_PAGE } from "@/utils/constants"
import { useGroups, useGroupDetailQuery, useCreateGroup, useUpdateGroup, useDeleteGroup } from "@/hooks/useGroups"
import { useCourses } from "@/hooks/useCourses"
import { useStudents } from "@/hooks/useStudents"
import type { Group } from "@/types/group"

const statusConfig: Record<string, { labelKey: string; variant: "success" | "secondary" | "destructive" | "default"; gradient: string; icon: React.ElementType }> = {
  active: { labelKey: "groups.statusActive", variant: "success", gradient: "from-emerald-500 to-teal-600", icon: CheckCircle2 },
  finished: { labelKey: "groups.statusFinished", variant: "secondary", gradient: "from-gray-400 to-slate-500", icon: Ban },
  closed: { labelKey: "groups.statusClosed", variant: "destructive", gradient: "from-rose-500 to-red-600", icon: Ban },
}

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.06, duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] as const } }),
}

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: { transition: { staggerChildren: 0.07 } },
}

const cardVariant = {
  hidden: { opacity: 0, y: 24, scale: 0.97 },
  visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] as const } },
  hover: { y: -5, transition: { duration: 0.25 } },
}

function getGroupInitials(name: string) {
  return name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2) || "G"
}

function GroupIcon({ name, status }: { name: string; status: string }) {
  const cfg = statusConfig[status]
  const initials = getGroupInitials(name)
  return (
    <div className={`h-full w-full flex items-center justify-center bg-gradient-to-br ${cfg?.gradient || "from-blue-500 to-purple-600"} text-white font-bold text-lg`}>
      {initials}
    </div>
  )
}

interface StatCardProps {
  label: string
  value: number
  icon: React.ElementType
  gradient: string
  shadow: string
  index: number
}

function StatCard({ label, value, icon: Icon, gradient, shadow, index }: StatCardProps) {
  return (
    <motion.div custom={index} variants={fadeUp} initial="hidden" animate="visible">
      <Card className="relative overflow-hidden border-0 bg-gradient-to-br from-card to-muted/30 shadow-lg hover:shadow-xl transition-all duration-300">
        <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-[0.03]`} />
        <CardContent className="p-5 relative">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">{label}</p>
              <p className="text-3xl font-bold tracking-tight">{value}</p>
            </div>
            <div className={`h-11 w-11 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center shadow-lg ${shadow}`}>
              <Icon className="h-5 w-5 text-white" />
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

export function GroupsPage() {
  const { t } = useTranslation()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [searchInput, setSearchInput] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [selected, setSelected] = useState<Group | null>(null)
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [showDetailDialog, setShowDetailDialog] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [studentSearch, setStudentSearch] = useState("")

  const groupSchema = z.object({
    name: z.string().min(1, t("groups.nameRequired")),
    course: z.string().min(1, t("groups.courseRequired")),
    teacher: z.string().min(1, t("groups.teacherRequired")),
    students: z.array(z.string()).optional(),
    schedule: z.string().min(1, t("groups.scheduleRequired")),
    room: z.string().optional().or(z.literal("")),
    max_students: z.string().refine((v) => !isNaN(Number(v)) && Number(v) > 0, t("groups.positiveNumber")),
    start_date: z.string().min(1, t("groups.startDateRequired")),
    end_date: z.string().min(1, t("groups.endDateRequired")),
    status: z.string().optional(),
  })

  type GroupForm = z.infer<typeof groupSchema>

  const { data: groups, isLoading, isError } = useGroups({ page, search })
  const { data: coursesData } = useCourses()
  const { data: studentsData } = useStudents({ search: studentSearch || undefined })
  const createGroup = useCreateGroup()
  const updateGroup = useUpdateGroup()
  const deleteGroup = useDeleteGroup()

  const { data: detailData } = useGroupDetailQuery(selected?.id ?? 0)

  const courses = coursesData?.results ?? []
  const students = studentsData?.results ?? []

  const totalPages = groups ? Math.ceil(groups.count / ITEMS_PER_PAGE) : 0

  const handleSearch = () => {
    setSearch(searchInput)
    setPage(1)
  }

  const handleSearchKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSearch()
  }

  const currentUser = useAuthStore((s) => s.user)
  const userRole = currentUser?.role

  const filtered = useMemo(() => {
    if (!groups?.results) return []
    return groups.results.filter((g) => {
      const q = search.toLowerCase()
      const matchesSearch = !q || g.name.toLowerCase().includes(q) || g.course.toLowerCase().includes(q) || (g.teacher && g.teacher.toLowerCase().includes(q))
      const matchesStatus = statusFilter === "all" || g.status === statusFilter
      const matchesRole =
        !userRole ||
        userRole === "admin" ||
        (userRole === "teacher" && g.teacher?.toLowerCase().includes(currentUser?.full_name?.toLowerCase() || "")) ||
        (userRole === "student") // backend filters for students
      return matchesSearch && matchesStatus && matchesRole
    })
  }, [groups, search, statusFilter, userRole, currentUser])

  const stats = useMemo(() => {
    const all = groups?.results || []
    return {
      total: groups?.count ?? all.length,
      active: all.filter((g) => g.status === "active").length,
      finished: all.filter((g) => g.status === "finished").length,
    }
  }, [groups])

  // Create form
  const createForm = useForm<GroupForm>({
    resolver: zodResolver(groupSchema),
    defaultValues: { status: "active", max_students: "20" },
  })

  const handleCreate = (data: GroupForm) => {
    const payload = {
      ...data,
      max_students: Number(data.max_students),
      room: data.room || "",
    }
    createGroup.mutate(payload, {
      onSuccess: () => { setShowCreateDialog(false); createForm.reset(); setStudentSearch("") },
    })
  }

  // Edit form
  const editForm = useForm<GroupForm>({
    resolver: zodResolver(groupSchema),
  })

  const openEdit = (group: Group) => {
    setSelected(group)
    setShowEditDialog(true)
  }

  useEffect(() => {
    if (showEditDialog && selected && detailData) {
      editForm.reset({
        name: selected.name,
        course: selected.course,
        teacher: selected.teacher || "",
        schedule: detailData.schedule || "",
        room: detailData.room || "",
        max_students: String(detailData.max_students || 20),
        start_date: detailData.start_date || "",
        end_date: detailData.end_date || "",
        status: selected.status,
      })
    }
  }, [showEditDialog, selected, detailData])

  const handleEdit = (data: GroupForm) => {
    if (!selected) return
    const payload = { ...data, max_students: Number(data.max_students), room: data.room || "" }
    updateGroup.mutate(
      { id: selected.id, data: payload },
      { onSuccess: () => { setShowEditDialog(false); setSelected(null); setStudentSearch("") } },
    )
  }

  // Detail
  const openDetail = (group: Group) => {
    setSelected(group)
    setShowDetailDialog(true)
  }

  // Delete
  const openDelete = (group: Group) => {
    setSelected(group)
    setShowDeleteDialog(true)
  }

  const handleDelete = () => {
    if (!selected) return
    deleteGroup.mutate(selected.id, {
      onSuccess: () => { setShowDeleteDialog(false); setSelected(null) },
    })
  }

  const statusFilters = [
    { value: "all", labelKey: "groups.filterAll" },
    { value: "active", labelKey: "groups.filterActive" },
    { value: "finished", labelKey: "groups.filterFinished" },
    { value: "closed", labelKey: "groups.filterClosed" },
  ]

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8 pb-8">
      {/* === Header === */}
      <motion.div custom={0} variants={fadeUp} initial="hidden" animate="visible" className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/20 shrink-0">
            <Layers className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{t("groups.title")}</h1>
            <p className="text-sm text-muted-foreground">{t("groups.subtitle")}</p>
          </div>
        </div>
        <Button
          onClick={() => setShowCreateDialog(true)}
          className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg shadow-blue-500/20 transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/30"
          size="lg"
        >
          <Plus className="mr-2 h-4 w-4" />
          {t("groups.createGroup")}
        </Button>
      </motion.div>

      {/* === Stats === */}
      <motion.div initial="hidden" animate="visible" className="grid gap-4 sm:grid-cols-3">
        <StatCard label={t("groups.totalGroups")} value={stats.total} icon={Layers} gradient="from-blue-500 to-purple-600" shadow="shadow-blue-500/10" index={0} />
        <StatCard label={t("groups.activeGroups")} value={stats.active} icon={CheckCircle2} gradient="from-emerald-500 to-teal-600" shadow="shadow-emerald-500/10" index={1} />
        <StatCard label={t("groups.finishedGroups")} value={stats.finished} icon={Ban} gradient="from-gray-400 to-slate-500" shadow="shadow-gray-400/10" index={2} />
      </motion.div>

      {/* === Search + Filter === */}
      <motion.div custom={1} variants={fadeUp} initial="hidden" animate="visible" className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
          <Input
            placeholder={t("groups.searchPlaceholder")}
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={handleSearchKeyDown}
            className="pl-10 h-11 bg-card border-muted/50 focus-visible:ring-blue-500/30 transition-all duration-200"
          />
          {searchInput && (
            <button
              onClick={() => { setSearchInput(""); setSearch(""); setPage(1) }}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground/60 hover:text-foreground transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <div className="flex gap-2">
          {statusFilters.map((f) => (
            <button
              key={f.value}
              onClick={() => setStatusFilter(f.value)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                statusFilter === f.value
                  ? "bg-primary text-primary-foreground shadow-md"
                  : "bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              {t(f.labelKey)}
            </button>
          ))}
        </div>
      </motion.div>

      {/* === Groups Grid === */}
      <AnimatePresence mode="wait">
        {isLoading ? (
          <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Card key={i} className="overflow-hidden border-0 shadow-lg">
                <CardContent className="p-0">
                  <div className="p-5 space-y-4">
                    <div className="flex items-center gap-3">
                      <Skeleton className="h-12 w-12 rounded-xl" />
                      <div className="space-y-2 flex-1">
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-3 w-1/2" />
                      </div>
                    </div>
                    <div className="space-y-2.5">
                      <Skeleton className="h-3 w-full" />
                      <Skeleton className="h-3 w-4/5" />
                    </div>
                  </div>
                  <div className="px-5 py-3 border-t bg-muted/10 flex justify-between">
                    <Skeleton className="h-7 w-16 rounded-lg" />
                    <div className="flex gap-1.5">
                      <Skeleton className="h-8 w-8 rounded-lg" />
                      <Skeleton className="h-8 w-8 rounded-lg" />
                      <Skeleton className="h-8 w-8 rounded-lg" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </motion.div>
        ) : isError ? (
          <motion.div key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-16">
            <div className="h-16 w-16 rounded-2xl bg-destructive/10 flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="h-8 w-8 text-destructive" />
            </div>
            <p className="text-lg font-medium text-destructive">{t("groups.loadError")}</p>
            <p className="text-sm text-muted-foreground mt-1">{t("groups.loadErrorHint")}</p>
          </motion.div>
        ) : filtered.length === 0 ? (
          <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-16">
            <div className="h-20 w-20 rounded-3xl bg-gradient-to-br from-blue-500/10 to-purple-600/10 flex items-center justify-center mx-auto mb-5">
              <Layers className="h-10 w-10 text-blue-500/50" />
            </div>
            <p className="text-xl font-semibold text-muted-foreground">
              {search || statusFilter !== "all" ? t("groups.noFilterMatch") : t("groups.noGroupsYet")}
            </p>
            <p className="text-sm text-muted-foreground/70 mt-1.5">
              {search || statusFilter !== "all" ? t("groups.tryAdjusting") : t("groups.createFirst")}
            </p>
          </motion.div>
        ) : (
          <motion.div
            key="grid"
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
          >
            {filtered.map((group) => {
              const cfg = statusConfig[group.status] || statusConfig.active
              return (
                <motion.div key={group.id} variants={cardVariant} whileHover="hover">
                  <Card className="group overflow-hidden border-0 bg-card shadow-md hover:shadow-xl transition-all duration-300 h-full flex flex-col">
                    {/* Colored top bar */}
                    <div className={`h-1.5 w-full bg-gradient-to-r ${cfg.gradient}`} />

                    <CardContent className="p-0 flex flex-col h-full">
                      <div className="p-5 flex flex-col h-full">
                        {/* Header with icon + name */}
                        <div className="flex items-start gap-3.5 mb-4">
                          <div className="h-12 w-12 rounded-xl overflow-hidden shadow-md shrink-0 ring-1 ring-border/50">
                            <Avatar className="h-full w-full">
                              <AvatarFallback className="bg-transparent">
                                <GroupIcon name={group.name} status={group.status} />
                              </AvatarFallback>
                            </Avatar>
                          </div>
                          <div className="min-w-0 flex-1">
                            <h3 className="font-semibold text-[15px] leading-tight truncate">{group.name}</h3>
                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground/70 mt-0.5">
                              <BookOpen className="h-3 w-3 shrink-0" />
                              <span className="truncate">{group.course}</span>
                            </div>
                          </div>
                          <Badge variant={cfg.variant} className="text-[11px] px-2.5 py-0.5 font-medium shrink-0">
                            <cfg.icon className="h-3 w-3 mr-1 inline" />
                            {t(cfg.labelKey)}
                          </Badge>
                        </div>

                        <div className="flex-1 space-y-3">
                          {/* Teacher */}
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center shrink-0 ring-1 ring-primary/10">
                              <User className="h-4 w-4 text-primary" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-[11px] uppercase tracking-wider text-muted-foreground/50">{t("groups.teacherLabel")}</p>
                              <p className="text-sm font-medium truncate">{group.teacher || "—"}</p>
                            </div>
                          </div>

                          {/* Schedule */}
                          {group.schedule && (
                            <div className="flex items-center gap-2.5">
                              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-500/10 to-orange-500/5 flex items-center justify-center shrink-0 ring-1 ring-amber-500/10">
                                <Clock className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                              </div>
                              <div className="min-w-0">
                                <p className="text-[11px] uppercase tracking-wider text-muted-foreground/50">{t("groups.schedule")}</p>
                                <p className="text-sm font-medium truncate">{group.schedule}</p>
                              </div>
                            </div>
                          )}

                          {/* Room */}
                          {group.room && (
                            <div className="flex items-center gap-2.5">
                              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-green-500/10 to-emerald-500/5 flex items-center justify-center shrink-0 ring-1 ring-green-500/10">
                                <DoorOpen className="h-4 w-4 text-green-600 dark:text-green-400" />
                              </div>
                              <div className="min-w-0">
                                <p className="text-[11px] uppercase tracking-wider text-muted-foreground/50">{t("groups.room")}</p>
                                <p className="text-sm font-medium truncate">{group.room}</p>
                              </div>
                            </div>
                          )}

                          {/* Students */}
                          <div>
                            <div className="flex items-center justify-between mb-1.5">
                              <div className="flex items-center gap-2 text-sm">
                                <Users className="h-4 w-4 text-primary/60" />
                                <span className="font-medium">{group.student_count ?? 0}</span>
                                {group.max_students && (
                                  <span className="text-muted-foreground/50">/ {group.max_students}</span>
                                )}
                              </div>
                              <span className="text-xs text-muted-foreground/50">{t("groups.students")}</span>
                            </div>
                            <div className="h-2 bg-muted rounded-full overflow-hidden">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${Math.min(((group.student_count ?? 0) / (group.max_students || 20)) * 100, 100)}%` }}
                                transition={{ duration: 1, ease: [0.25, 0.46, 0.45, 0.94] }}
                                className="h-full rounded-full bg-gradient-to-r from-blue-500 to-purple-600"
                              />
                            </div>
                          </div>

                          {/* Dates */}
                          {(group.start_date || group.end_date) && (
                            <div className="flex items-center gap-2.5">
                              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500/10 to-purple-500/5 flex items-center justify-center shrink-0 ring-1 ring-violet-500/10">
                                <Calendar className="h-4 w-4 text-violet-600 dark:text-violet-400" />
                              </div>
                              <div className="min-w-0 text-sm">
                                {group.start_date && <span>{group.start_date}</span>}
                                {group.start_date && group.end_date && <span className="text-muted-foreground/50 mx-1">→</span>}
                                {group.end_date && <span>{group.end_date}</span>}
                                {!group.start_date && !group.end_date && <span className="text-muted-foreground">—</span>}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Footer */}
                      <div className="px-5 py-3 border-t bg-muted/10 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 opacity-70 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => openDetail(group)} className="h-8 w-8 rounded-lg hover:bg-primary/10 text-muted-foreground hover:text-primary transition-all flex items-center justify-center" title={t("groups.viewDetails")}>
                            <Eye className="h-4 w-4" />
                          </button>
                          <button onClick={() => openEdit(group)} className="h-8 w-8 rounded-lg hover:bg-blue-500/10 text-muted-foreground hover:text-blue-500 transition-all flex items-center justify-center" title={t("groups.edit")}>
                            <Edit className="h-4 w-4" />
                          </button>
                          <button onClick={() => openDelete(group)} className="h-8 w-8 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-all flex items-center justify-center" title={t("groups.delete")}>
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                        <p className="text-[11px] text-muted-foreground/40">{t("groups.id")}{group.id}</p>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )
            })}
          </motion.div>
        )}
      </AnimatePresence>

      {/* === Pagination === */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            {t("groups.pageOf")} {page} {t("groups.of")} {totalPages} ({groups?.count} {t("groups.total")})
          </p>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page <= 1}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page >= totalPages}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* === Create Dialog === */}
      <Dialog open={showCreateDialog} onOpenChange={(v) => { setShowCreateDialog(v); if (!v) setStudentSearch("") }}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-center gap-3 mb-1">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
                <Plus className="h-5 w-5 text-white" />
              </div>
              <div>
                <DialogTitle className="text-xl">{t("groups.createGroup")}</DialogTitle>
                <DialogDescription>{t("groups.createDescription")}</DialogDescription>
              </div>
            </div>
          </DialogHeader>
          <form onSubmit={createForm.handleSubmit(handleCreate)} className="space-y-4">
            <Input label={t("groups.groupName")} error={createForm.formState.errors.name?.message} {...createForm.register("name")} />

            <div className="space-y-2">
              <label className="text-sm font-medium">{t("groups.course")}</label>
              <select className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 transition-all" {...createForm.register("course")}>
                <option value="">{t("groups.selectCourse")}</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
              {createForm.formState.errors.course && <p className="text-sm text-destructive">{createForm.formState.errors.course.message}</p>}
            </div>

            <Input label={t("groups.teacherFullName")} placeholder={t("groups.teacherPlaceholder")} error={createForm.formState.errors.teacher?.message} {...createForm.register("teacher")} />
            <p className="text-xs text-muted-foreground -mt-2">{t("groups.teacherHint")}</p>

            <div className="space-y-2">
              <label className="text-sm font-medium">{t("groups.students")}</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
                <input
                  type="text"
                  placeholder={t("groups.searchStudents")}
                  value={studentSearch}
                  onChange={(e) => setStudentSearch(e.target.value)}
                  className="w-full h-9 rounded-xl border border-input bg-background pl-9 pr-3 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 transition-all"
                />
              </div>
              <div className="max-h-36 overflow-y-auto border rounded-xl p-2.5 space-y-1">
                {students.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-2">{t("groups.noStudentsAvailable")}</p>
                ) : (
                  students.map((s) => {
                    const fullName = `${s.first_name} ${s.last_name}`.trim()
                    return (
                      <label key={s.id} className="flex items-center gap-2.5 text-sm cursor-pointer hover:bg-accent rounded-lg px-3 py-1.5 transition-colors">
                        <input type="checkbox" value={fullName} {...createForm.register("students")} className="rounded accent-blue-600" />
                        <div className="h-6 w-6 rounded-full bg-gradient-to-br from-blue-500/20 to-purple-600/20 flex items-center justify-center text-[10px] font-bold text-blue-600">
                          {getGroupInitials(fullName || s.username || "")}
                        </div>
                        <span>{fullName || s.username}</span>
                      </label>
                    )
                  })
                )}
              </div>
            </div>

            <Input label={t("groups.schedule")} placeholder={t("groups.schedulePlaceholder")} error={createForm.formState.errors.schedule?.message} {...createForm.register("schedule")} />
            <Input label={t("groups.room")} placeholder={t("groups.roomPlaceholder")} error={createForm.formState.errors.room?.message} {...createForm.register("room")} />
            <Input label={t("groups.maxStudents")} type="number" error={createForm.formState.errors.max_students?.message} {...createForm.register("max_students")} />

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">{t("groups.startDate")}</label>
                <input type="date" className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 transition-all" {...createForm.register("start_date")} />
                {createForm.formState.errors.start_date && <p className="text-sm text-destructive">{createForm.formState.errors.start_date.message}</p>}
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">{t("groups.endDate")}</label>
                <input type="date" className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 transition-all" {...createForm.register("end_date")} />
                {createForm.formState.errors.end_date && <p className="text-sm text-destructive">{createForm.formState.errors.end_date.message}</p>}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">{t("groups.status")}</label>
              <select className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 transition-all" {...createForm.register("status")}>
                <option value="active">{t("groups.statusActive")}</option>
                <option value="finished">{t("groups.statusFinished")}</option>
                <option value="closed">{t("groups.statusClosed")}</option>
              </select>
            </div>

            <DialogFooter className="gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => { setShowCreateDialog(false); setStudentSearch("") }}>{t("groups.cancel")}</Button>
              <Button type="submit" disabled={createGroup.isPending} className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white">
                {createGroup.isPending ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />{t("groups.creating")}</> : t("groups.createGroup")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* === Edit Dialog === */}
      <Dialog open={showEditDialog} onOpenChange={(v) => { setShowEditDialog(v); if (!v) setStudentSearch("") }}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-center gap-3 mb-1">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
                <Edit className="h-5 w-5 text-white" />
              </div>
              <div>
                <DialogTitle className="text-xl">{t("groups.editGroup")}</DialogTitle>
                <DialogDescription>{t("groups.editDescription")}</DialogDescription>
              </div>
            </div>
          </DialogHeader>
          <form onSubmit={editForm.handleSubmit(handleEdit)} className="space-y-4">
            <Input label={t("groups.groupName")} error={editForm.formState.errors.name?.message} {...editForm.register("name")} />

            <div className="space-y-2">
              <label className="text-sm font-medium">{t("groups.course")}</label>
              <select className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 transition-all" {...editForm.register("course")}>
                <option value="">{t("groups.selectCourse")}</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
              {editForm.formState.errors.course && <p className="text-sm text-destructive">{editForm.formState.errors.course.message}</p>}
            </div>

            <Input label={t("groups.teacherFullName")} placeholder={t("groups.teacherPlaceholder")} error={editForm.formState.errors.teacher?.message} {...editForm.register("teacher")} />

            <div className="space-y-2">
              <label className="text-sm font-medium">{t("groups.students")}</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
                <input
                  type="text"
                  placeholder={t("groups.searchStudents")}
                  value={studentSearch}
                  onChange={(e) => setStudentSearch(e.target.value)}
                  className="w-full h-9 rounded-xl border border-input bg-background pl-9 pr-3 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 transition-all"
                />
              </div>
              <div className="max-h-36 overflow-y-auto border rounded-xl p-2.5 space-y-1">
                {students.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-2">{t("groups.noStudentsAvailable")}</p>
                ) : (
                  students.map((s) => {
                    const fullName = `${s.first_name} ${s.last_name}`.trim()
                    return (
                      <label key={s.id} className="flex items-center gap-2.5 text-sm cursor-pointer hover:bg-accent rounded-lg px-3 py-1.5 transition-colors">
                        <input type="checkbox" value={fullName} {...editForm.register("students")} className="rounded accent-blue-600" />
                        <div className="h-6 w-6 rounded-full bg-gradient-to-br from-blue-500/20 to-purple-600/20 flex items-center justify-center text-[10px] font-bold text-blue-600">
                          {getGroupInitials(fullName || s.username || "")}
                        </div>
                        <span>{fullName || s.username}</span>
                      </label>
                    )
                  })
                )}
              </div>
            </div>

            <Input label={t("groups.schedule")} placeholder={t("groups.schedulePlaceholder")} error={editForm.formState.errors.schedule?.message} {...editForm.register("schedule")} />
            <Input label={t("groups.room")} placeholder={t("groups.roomPlaceholder")} error={editForm.formState.errors.room?.message} {...editForm.register("room")} />
            <Input label={t("groups.maxStudents")} type="number" error={editForm.formState.errors.max_students?.message} {...editForm.register("max_students")} />

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">{t("groups.startDate")}</label>
                <input type="date" className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 transition-all" {...editForm.register("start_date")} />
                {editForm.formState.errors.start_date && <p className="text-sm text-destructive">{editForm.formState.errors.start_date.message}</p>}
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">{t("groups.endDate")}</label>
                <input type="date" className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 transition-all" {...editForm.register("end_date")} />
                {editForm.formState.errors.end_date && <p className="text-sm text-destructive">{editForm.formState.errors.end_date.message}</p>}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">{t("groups.status")}</label>
              <select className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 transition-all" {...editForm.register("status")}>
                <option value="active">{t("groups.statusActive")}</option>
                <option value="finished">{t("groups.statusFinished")}</option>
                <option value="closed">{t("groups.statusClosed")}</option>
              </select>
            </div>

            <DialogFooter className="gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => { setShowEditDialog(false); setStudentSearch("") }}>{t("groups.cancel")}</Button>
              <Button type="submit" disabled={updateGroup.isPending} className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white">
                {updateGroup.isPending ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />{t("groups.saving")}</> : t("groups.saveChanges")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* === Detail Dialog === */}
      <Dialog open={showDetailDialog} onOpenChange={setShowDetailDialog}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="sr-only">{t("groups.groupDetails")}</DialogTitle>
          </DialogHeader>
          {selected && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
              {/* Header */}
              <div className="flex items-center gap-4">
                <div className="h-14 w-14 rounded-2xl overflow-hidden shadow-lg ring-2 ring-background">
                  <Avatar className="h-full w-full">
                    <AvatarFallback className="bg-transparent">
                      <GroupIcon name={selected.name} status={selected.status} />
                    </AvatarFallback>
                  </Avatar>
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="text-xl font-bold truncate">{selected.name}</h2>
                  <div className="flex items-center gap-2 mt-0.5">
                    <Badge variant={statusConfig[selected.status]?.variant || "default"} className="text-xs px-2.5 py-0.5">
                      {selected.status_display}
                    </Badge>
                    <span className="text-sm text-muted-foreground">#{selected.id}</span>
                  </div>
                </div>
              </div>

              {/* Detail fields */}
              <div className="rounded-xl bg-muted/30 p-5 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-[11px] uppercase tracking-wider text-muted-foreground/70 flex items-center gap-1.5">
                      <BookOpen className="h-3 w-3" /> {t("groups.course")}
                    </p>
                    <p className="text-sm font-medium">{selected.course}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[11px] uppercase tracking-wider text-muted-foreground/70 flex items-center gap-1.5">
                      <User className="h-3 w-3" /> {t("groups.teacherLabel")}
                    </p>
                    <p className="text-sm font-medium">{selected.teacher || "—"}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[11px] uppercase tracking-wider text-muted-foreground/70 flex items-center gap-1.5">
                      <Clock className="h-3 w-3" /> {t("groups.schedule")}
                    </p>
                    <p className="text-sm font-medium">{detailData?.schedule || "—"}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[11px] uppercase tracking-wider text-muted-foreground/70 flex items-center gap-1.5">
                      <DoorOpen className="h-3 w-3" /> {t("groups.room")}
                    </p>
                    <p className="text-sm font-medium">{detailData?.room || "—"}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[11px] uppercase tracking-wider text-muted-foreground/70 flex items-center gap-1.5">
                      <Calendar className="h-3 w-3" /> {t("groups.startDate")}
                    </p>
                    <p className="text-sm font-medium">{detailData?.start_date || "—"}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[11px] uppercase tracking-wider text-muted-foreground/70 flex items-center gap-1.5">
                      <Calendar className="h-3 w-3" /> {t("groups.endDate")}
                    </p>
                    <p className="text-sm font-medium">{detailData?.end_date || "—"}</p>
                  </div>
                </div>

                {/* Capacity bar */}
                {detailData && (
                  <div className="space-y-1.5">
                    <p className="text-[11px] uppercase tracking-wider text-muted-foreground/70 flex items-center gap-1.5">
                      <Users className="h-3 w-3" /> {t("groups.capacity")}
                    </p>
                    <div className="flex items-center gap-3">
                      <div className="flex-1 h-2.5 bg-muted rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.min((detailData.students.length / detailData.max_students) * 100, 100)}%` }}
                          transition={{ duration: 1, ease: [0.25, 0.46, 0.45, 0.94] }}
                          className={`h-full rounded-full bg-gradient-to-r from-blue-500 to-purple-600`}
                        />
                      </div>
                      <span className="text-sm font-medium whitespace-nowrap">{detailData.students.length}/{detailData.max_students}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Students list */}
              {detailData && detailData.students.length > 0 && (
                <div className="space-y-2.5">
                  <p className="text-[11px] uppercase tracking-wider text-muted-foreground/70 flex items-center gap-1.5">
                    <Users className="h-3 w-3" /> {t("groups.students")} ({detailData.students.length})
                  </p>
                  <div className="rounded-xl bg-muted/30 p-3 space-y-1.5 max-h-40 overflow-y-auto">
                    {detailData.students.map((name, i) => (
                      <div key={i} className="flex items-center gap-2.5 py-1">
                        <div className="h-7 w-7 rounded-full bg-gradient-to-br from-blue-500/20 to-purple-600/20 flex items-center justify-center text-[10px] font-bold text-blue-600 shrink-0">
                          {getGroupInitials(name)}
                        </div>
                        <span className="text-sm">{name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Dates */}
              <div className="flex items-center justify-between text-xs text-muted-foreground border-t pt-3">
                <span>{t("groups.created")} {detailData?.created_at ? new Date(detailData.created_at).toLocaleDateString() : "—"}</span>
                <span>{t("groups.updated")} {detailData?.updated_at ? new Date(detailData.updated_at).toLocaleDateString() : "—"}</span>
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-1">
                <Button variant="outline" className="flex-1" onClick={() => { setShowDetailDialog(false); openEdit(selected) }}>
                  <Edit className="mr-2 h-4 w-4" /> {t("groups.edit")}
                </Button>
                <Button variant="destructive" className="flex-1" onClick={() => { setShowDetailDialog(false); openDelete(selected) }}>
                  <Trash2 className="mr-2 h-4 w-4" /> {t("groups.delete")}
                </Button>
              </div>
            </motion.div>
          )}
        </DialogContent>
      </Dialog>

      {/* === Delete Dialog === */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <div className="flex items-center gap-3 mb-1">
              <div className="h-12 w-12 rounded-2xl bg-destructive/10 flex items-center justify-center">
                <AlertTriangle className="h-6 w-6 text-destructive" />
              </div>
              <div>
                <DialogTitle className="text-lg">{t("groups.deleteGroup")}</DialogTitle>
                <DialogDescription>{t("groups.deleteDescription")}</DialogDescription>
              </div>
            </div>
          </DialogHeader>
          {selected && (
            <div className="flex items-center gap-3 bg-muted/30 rounded-xl p-3.5">
              <div className="h-10 w-10 rounded-xl overflow-hidden shrink-0 ring-1 ring-border/50">
                <Avatar className="h-full w-full">
                  <AvatarFallback className="bg-transparent">
                    <GroupIcon name={selected.name} status={selected.status} />
                  </AvatarFallback>
                </Avatar>
              </div>
              <div>
                <p className="font-medium text-sm">{selected.name}</p>
                <p className="text-xs text-muted-foreground">{selected.course}</p>
              </div>
            </div>
          )}
          <p className="text-sm text-muted-foreground bg-destructive/5 rounded-xl p-3.5 border border-destructive/10">
            {t("groups.deleteWarning")}
          </p>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>{t("groups.cancel")}</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={deleteGroup.isPending}>
              {deleteGroup.isPending ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />{t("groups.deleting")}</> : t("groups.deleteGroup")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  )
}
