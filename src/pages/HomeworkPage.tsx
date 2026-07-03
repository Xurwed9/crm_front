import { useState, useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useNavigate } from "react-router-dom"
import { useTranslation } from "react-i18next"
import {
  Search,
  Plus,
  Edit,
  Trash2,
  Eye,
  Loader2,
  GraduationCap,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  X,
  BookOpen,
  Calendar,
  Clock,
  FileText,
  Paperclip,
  Filter,
  Download,
  Bookmark,
  ListChecks,
  Timer,
  AlertCircle,
  CheckCircle2,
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
import { Skeleton } from "@/components/ui/skeleton"
import {
  useHomeworks,
  useCreateHomework,
  useUpdateHomework,
  useDeleteHomework,
} from "@/hooks/useHomework"
import { useLessons } from "@/hooks/useLessons"
import { ITEMS_PER_PAGE } from "@/utils/constants"
import type { Homework, HomeworkCreate, HomeworkUpdate } from "@/types/homework"
import type { Lesson } from "@/types/lesson"

const homeworkSchema = z.object({
  lesson: z.string().min(1, "Lesson is required"),
  title: z.string().min(1, "Title is required"),
  description: z.string().optional().or(z.literal("")),
  deadline: z.string().min(1, "Deadline is required"),
  attachment: z.string().optional().or(z.literal("")),
})

type HomeworkForm = z.infer<typeof homeworkSchema>

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { transition: { staggerChildren: 0.07 } },
}

const statCardVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.95 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { delay: i * 0.1, duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] as const },
  }),
}

const cardVariants = {
  hidden: { opacity: 0, y: 24, scale: 0.97 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] as const },
  },
  hover: { y: -6, transition: { duration: 0.25 } },
}

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] as const },
  },
}

function getHomeworkStatus(deadline: string): {
  label: string
  variant: "success" | "warning" | "destructive" | "secondary"
  icon: typeof Clock
} {
  const now = new Date()
  const due = new Date(deadline)
  const diffMs = due.getTime() - now.getTime()
  const diffHours = diffMs / (1000 * 60 * 60)

  if (diffMs < 0) return { label: "Overdue", variant: "destructive", icon: AlertCircle }
  if (diffHours <= 24) return { label: "Due Today", variant: "warning", icon: Timer }
  return { label: "Upcoming", variant: "success", icon: Clock }
}

function getHomeworkStatusLabel(label: string, t: (key: string) => string): string {
  switch (label) {
    case "Overdue": return t("homework.overdue")
    case "Due Today": return t("homework.dueToday")
    case "Upcoming": return t("homework.upcoming")
    default: return label
  }
}

function formatDeadline(deadline: string): string {
  const d = new Date(deadline)
  const now = new Date()
  const diffMs = d.getTime() - now.getTime()
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))
  const diffHours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))

  if (diffMs < 0) {
    const absDays = Math.floor(Math.abs(diffMs) / (1000 * 60 * 60 * 24))
    if (absDays === 0) return "Overdue today"
    return `Overdue by ${absDays} day${absDays > 1 ? "s" : ""}`
  }
  if (diffDays > 0) return `${diffDays}d ${diffHours}h remaining`
  if (diffHours > 0) return `${diffHours}h remaining`
  return "Due now"
}

function getDeadlineColor(deadline: string): string {
  const now = new Date()
  const due = new Date(deadline)
  const diffMs = due.getTime() - now.getTime()
  if (diffMs < 0) return "text-red-500"
  if (diffMs < 24 * 60 * 60 * 1000) return "text-amber-500"
  return "text-emerald-500"
}

export function HomeworkPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [searchInput, setSearchInput] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [selected, setSelected] = useState<Homework | null>(null)
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)

  const { data, isLoading, isError } = useHomeworks({ page, search })
  const { data: lessonsData } = useLessons({})
  const createHomework = useCreateHomework()
  const updateHomework = useUpdateHomework()
  const deleteHomework = useDeleteHomework()

  const lessons = useMemo(() => lessonsData?.results || [], [lessonsData])

  const homeworks = useMemo(() => {
    if (!data?.results) return []
    return data.results.filter((h) => {
      const q = search.toLowerCase()
      const matchesSearch =
        !q ||
        h.title?.toLowerCase().includes(q) ||
        h.lesson?.toLowerCase().includes(q) ||
        h.description?.toLowerCase().includes(q)

      const status = getHomeworkStatus(h.deadline).label.toLowerCase()
      const matchesStatus = statusFilter === "all" || status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [data, search, statusFilter])

  const totalPages = data ? Math.ceil(data.count / ITEMS_PER_PAGE) : 0

  const handleSearch = () => {
    setSearch(searchInput)
    setPage(1)
  }

  const handleSearchKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSearch()
  }

  const stats = useMemo(() => {
    const all = data?.results || []
    const now = new Date()
    return {
      total: data?.count ?? all.length,
      upcoming: all.filter((h) => {
        const d = new Date(h.deadline)
        return d.getTime() > now.getTime() && d.getTime() - now.getTime() > 24 * 60 * 60 * 1000
      }).length,
      overdue: all.filter((h) => new Date(h.deadline).getTime() < now.getTime()).length,
      dueToday: all.filter((h) => {
        const d = new Date(h.deadline)
        const diffMs = d.getTime() - now.getTime()
        return diffMs >= 0 && diffMs <= 24 * 60 * 60 * 1000
      }).length,
    }
  }, [data])

  // Create form
  const createForm = useForm<HomeworkForm>({
    resolver: zodResolver(homeworkSchema),
    defaultValues: { description: "", attachment: "" },
  })

  const handleCreate = (formData: HomeworkForm) => {
    const payload: HomeworkCreate = {
      lesson: Number(formData.lesson),
      title: formData.title,
      description: formData.description || undefined,
      deadline: new Date(formData.deadline).toISOString(),
      attachment: formData.attachment || undefined,
    }
    createHomework.mutate(payload, {
      onSuccess: () => {
        setShowCreateDialog(false)
        createForm.reset()
      },
    })
  }

  // Edit form
  const editForm = useForm<HomeworkForm>({
    resolver: zodResolver(homeworkSchema),
  })

  const openEdit = (homework: Homework) => {
    setSelected(homework)
    const lessonObj = lessons.find(
      (l: Lesson) => l.topic === homework.lesson || l.id.toString() === homework.lesson,
    )
    const deadlineDate = homework.deadline
      ? new Date(homework.deadline).toISOString().slice(0, 16)
      : ""
    editForm.reset({
      lesson: lessonObj ? String(lessonObj.id) : "",
      title: homework.title || "",
      description: homework.description || "",
      deadline: deadlineDate,
      attachment: homework.attachment || "",
    })
    setShowEditDialog(true)
  }

  const handleEdit = (formData: HomeworkForm) => {
    if (!selected) return
    const payload: HomeworkUpdate = {
      lesson: Number(formData.lesson),
      title: formData.title,
      description: formData.description || undefined,
      deadline: new Date(formData.deadline).toISOString(),
      attachment: formData.attachment || undefined,
    }
    updateHomework.mutate(
      { id: selected.id, data: payload },
      { onSuccess: () => { setShowEditDialog(false); setSelected(null) } },
    )
  }

  // Delete
  const openDelete = (homework: Homework) => {
    setSelected(homework)
    setShowDeleteDialog(true)
  }

  const handleDelete = () => {
    if (!selected) return
    deleteHomework.mutate(selected.id, {
      onSuccess: () => { setShowDeleteDialog(false); setSelected(null) },
    })
  }

  const statusFilters = [
    { value: "all", label: t("homework.all") },
    { value: "upcoming", label: t("homework.upcoming") },
    { value: "due today", label: t("homework.dueToday") },
    { value: "overdue", label: t("homework.overdue") },
  ]

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-8 pb-8"
    >
      {/* === Header === */}
      <motion.div variants={fadeUp} initial="hidden" animate="visible" className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-700 flex items-center justify-center shadow-lg shadow-violet-500/20 ring-1 ring-white/10">
              <BookOpen className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
                {t("homework.title")}
              </h1>
              <p className="text-sm text-muted-foreground">{t("homework.subtitle")}</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="transition-all duration-200"
          >
            <Download className="mr-1.5 h-4 w-4" />
            {t("homework.export")}
          </Button>
          <Button
            onClick={() => setShowCreateDialog(true)}
            className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white shadow-lg shadow-violet-500/20 transition-all duration-300 hover:shadow-xl hover:shadow-violet-500/30"
            size="lg"
          >
            <Plus className="mr-2 h-4 w-4" />
            {t("homework.createHomework")}
          </Button>
        </div>
      </motion.div>

      {/* === Stats Cards === */}
      <motion.div
        initial="hidden"
        animate="visible"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        {[
          { label: t("homework.statTotal"), statKey: "total", value: stats.total, icon: Bookmark, gradient: "from-violet-500 to-purple-600", shadow: "shadow-violet-500/10" },
          { label: t("homework.statUpcoming"), statKey: "upcoming", value: stats.upcoming, icon: Clock, gradient: "from-emerald-500 to-teal-600", shadow: "shadow-emerald-500/10" },
          { label: t("homework.statDueToday"), statKey: "dueToday", value: stats.dueToday, icon: Timer, gradient: "from-amber-500 to-yellow-600", shadow: "shadow-amber-500/10" },
          { label: t("homework.statOverdue"), statKey: "overdue", value: stats.overdue, icon: AlertCircle, gradient: "from-rose-500 to-red-600", shadow: "shadow-rose-500/10" },
        ].map((stat, i) => (
          <motion.div key={stat.statKey} custom={i} variants={statCardVariants}>
            <Card className="relative overflow-hidden border-0 bg-gradient-to-br from-card to-muted/30 shadow-lg hover:shadow-xl transition-all duration-500 group">
              <div className={`absolute inset-0 bg-gradient-to-br ${stat.gradient} opacity-[0.03] group-hover:opacity-[0.06] transition-opacity duration-500`} />
              <div className={`absolute -top-6 -right-6 h-16 w-16 rounded-full ${stat.gradient} opacity-[0.04] group-hover:opacity-[0.08] blur-2xl transition-all duration-500`} />
              <CardContent className="p-6 relative">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
                    <p className="text-3xl font-bold tracking-tight">
                      {isLoading ? (
                        <Skeleton className="h-8 w-12" />
                      ) : (
                        <motion.span
                          initial={{ opacity: 0, scale: 0.5 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ duration: 0.4, delay: 0.2 + i * 0.1 }}
                          className={
                            stat.statKey === "overdue" && stat.value > 0
                              ? "text-rose-500"
                              : stat.statKey === "dueToday" && stat.value > 0
                              ? "text-amber-500"
                              : ""
                          }
                        >
                          {stat.value}
                        </motion.span>
                      )}
                    </p>
                  </div>
                  <div className={`h-12 w-12 rounded-2xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center shadow-lg ${stat.shadow} group-hover:scale-110 transition-transform duration-300`}>
                    <stat.icon className="h-6 w-6 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      {/* === Search & Filters === */}
      <motion.div variants={fadeUp} initial="hidden" animate="visible" className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
            <Input
              placeholder={t("homework.searchPlaceholder")}
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyDown={handleSearchKeyDown}
              className="pl-10 h-11 bg-card border-muted/50 focus-visible:ring-violet-500/30 transition-all duration-200 rounded-xl"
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
          <div className="flex gap-2 flex-wrap">
            {statusFilters.map((f) => (
              <button
                key={f.value}
                onClick={() => { setStatusFilter(f.value); setPage(1) }}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                  statusFilter === f.value
                    ? "bg-gradient-to-r from-violet-600 to-purple-600 text-white shadow-md shadow-violet-500/20"
                    : "bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </motion.div>

      {/* === Homework Grid === */}
      <AnimatePresence mode="wait">
        {isLoading ? (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
          >
            {Array.from({ length: 6 }).map((_, i) => (
              <Card key={i} className="overflow-hidden border-0 shadow-lg rounded-2xl">
                <CardContent className="p-0">
                  <div className="p-5 space-y-4">
                    <div className="flex items-start gap-3">
                      <Skeleton className="h-10 w-10 rounded-xl" />
                      <div className="space-y-2 flex-1">
                        <Skeleton className="h-5 w-3/4" />
                        <Skeleton className="h-3 w-1/2" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Skeleton className="h-3 w-full" />
                      <Skeleton className="h-3 w-4/5" />
                    </div>
                    <div className="flex gap-2">
                      <Skeleton className="h-6 w-20 rounded-full" />
                      <Skeleton className="h-6 w-24 rounded-full" />
                    </div>
                  </div>
                  <div className="px-5 py-3 border-t bg-muted/20 flex justify-between">
                    <Skeleton className="h-3 w-32" />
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
          <motion.div key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20">
            <div className="h-20 w-20 rounded-3xl bg-destructive/10 flex items-center justify-center mx-auto mb-5">
              <AlertTriangle className="h-10 w-10 text-destructive" />
            </div>
            <p className="text-xl font-semibold text-destructive">{t("homework.failedLoad")}</p>
            <p className="text-sm text-muted-foreground mt-1.5">{t("homework.connectionError")}</p>
          </motion.div>
        ) : homeworks.length === 0 ? (
          <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20">
            <div className="h-24 w-24 rounded-3xl bg-gradient-to-br from-violet-500/10 to-purple-600/10 flex items-center justify-center mx-auto mb-6">
              <BookOpen className="h-12 w-12 text-violet-500/40" />
            </div>
            <p className="text-2xl font-semibold text-muted-foreground">
              {search || statusFilter !== "all"
                ? t("homework.noResults")
                : t("homework.noHomework")}
            </p>
            <p className="text-sm text-muted-foreground/70 mt-2 max-w-md mx-auto">
              {search || statusFilter !== "all"
                ? t("homework.adjustFilters")
                : t("homework.createFirst")}
            </p>
            {!search && statusFilter === "all" && (
              <Button
                onClick={() => setShowCreateDialog(true)}
                className="mt-6 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white shadow-lg"
              >
                <Plus className="mr-2 h-4 w-4" />
                {t("homework.createHomework")}
              </Button>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="grid"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
          >
            {homeworks.map((homework: Homework) => {
              const status = getHomeworkStatus(homework.deadline)
              const StatusIcon = status.icon
              return (
                <motion.div key={homework.id} variants={cardVariants} whileHover="hover" layout>
                  <Card className="group overflow-hidden border-0 bg-card shadow-md hover:shadow-xl transition-all duration-300 h-full flex flex-col rounded-2xl relative">
                    {/* Top color accent */}
                    <div className={`h-1.5 w-full shrink-0 ${
                      status.label === "Overdue" ? "bg-red-500" :
                      status.label === "Due Today" ? "bg-amber-500" :
                      "bg-emerald-500"
                    }`} />

                    <CardContent className="p-0 flex flex-col h-full">
                      <div className="p-5 pb-4">
                        {/* Title row */}
                        <div className="flex items-start gap-3 mb-3">
                          <div className={`shrink-0 h-10 w-10 rounded-xl flex items-center justify-center ${
                            status.label === "Overdue" ? "bg-red-500/10" :
                            status.label === "Due Today" ? "bg-amber-500/10" :
                            "bg-emerald-500/10"
                          }`}>
                            <FileText className={`h-5 w-5 ${
                              status.label === "Overdue" ? "text-red-500" :
                              status.label === "Due Today" ? "text-amber-500" :
                              "text-emerald-500"
                            }`} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="font-semibold text-[15px] leading-tight truncate">
                              {homework.title}
                            </p>
                            <div className="flex items-center gap-1.5 mt-0.5">
                              <BookOpen className="h-3 w-3 text-muted-foreground/60 shrink-0" />
                              <p className="text-xs text-muted-foreground/70 truncate">{homework.lesson}</p>
                            </div>
                          </div>
                        </div>

                        {/* Description */}
                        {homework.description && (
                          <p className="text-sm text-muted-foreground/80 line-clamp-2 mb-3 leading-relaxed">
                            {homework.description}
                          </p>
                        )}

                        {/* Deadline + Attachment indicator */}
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge
                            variant={status.variant}
                            className="flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-medium"
                          >
                            <StatusIcon className="h-3.5 w-3.5" />
                            {getHomeworkStatusLabel(status.label, t)}
                          </Badge>
                          <span className={`text-xs font-medium flex items-center gap-1 ${getDeadlineColor(homework.deadline)}`}>
                            <Calendar className="h-3.5 w-3.5" />
                            {formatDeadline(homework.deadline)}
                          </span>
                          {homework.attachment && (
                            <span className="text-xs text-muted-foreground/60 flex items-center gap-1 ml-auto">
                              <Paperclip className="h-3 w-3" />
                              {t("homework.attached")}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Footer */}
                      <div className="mt-auto px-5 py-3 border-t bg-muted/10 flex items-center justify-between">
                        <span className="text-xs text-muted-foreground/60">
                          {t("homework.created")} {new Date(homework.created_at).toLocaleDateString()}
                        </span>
                        <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                          <button
                            onClick={() => navigate(`/homework/${homework.id}`)}
                            className="h-8 w-8 rounded-lg hover:bg-primary/10 text-muted-foreground hover:text-primary transition-all flex items-center justify-center"
                            title={t("homework.viewDetails")}
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => openEdit(homework)}
                            className="h-8 w-8 rounded-lg hover:bg-violet-500/10 text-muted-foreground hover:text-violet-500 transition-all flex items-center justify-center"
                            title={t("homework.edit")}
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => openDelete(homework)}
                            className="h-8 w-8 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-all flex items-center justify-center"
                            title={t("homework.delete")}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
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
        <div className="flex items-center justify-between bg-card/50 backdrop-blur-sm rounded-2xl border p-4">
          <p className="text-sm text-muted-foreground">
            {t("homework.page")} {page} {t("homework.of")} {totalPages}
            <span className="ml-1.5 text-muted-foreground/60">({data?.count} {t("homework.totalRecords")})</span>
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="rounded-xl"
            >
              <ChevronLeft className="h-4 w-4 mr-1" />
              {t("homework.previous")}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="rounded-xl"
            >
              {t("homework.next")}
              <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
        </div>
      )}

      {/* === Create Dialog === */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-center gap-3 mb-1">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg shadow-violet-500/20">
                <Plus className="h-5 w-5 text-white" />
              </div>
              <div>
                <DialogTitle className="text-xl">{t("homework.createHomework")}</DialogTitle>
                <DialogDescription>{t("homework.assignHomework")}</DialogDescription>
              </div>
            </div>
          </DialogHeader>
          <form onSubmit={createForm.handleSubmit(handleCreate)} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">{t("homework.lessonRequired")}</label>
              <select
                className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/30 transition-all"
                {...createForm.register("lesson")}
              >
                <option value="">{t("homework.selectLesson")}</option>
                {lessons.map((l: Lesson) => (
                  <option key={l.id} value={l.id}>{l.topic} ({l.lesson_date})</option>
                ))}
              </select>
              {createForm.formState.errors.lesson && (
                <p className="text-sm text-destructive">{createForm.formState.errors.lesson.message}</p>
              )}
            </div>

            <Input
              label={t("homework.titleRequired")}
              error={createForm.formState.errors.title?.message}
              placeholder={t("homework.titlePlaceholder")}
              {...createForm.register("title")}
            />

            <div className="space-y-2">
              <label className="text-sm font-medium">{t("homework.description")}</label>
              <textarea
                className="flex w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/30 min-h-[100px] transition-all resize-none"
                placeholder={t("homework.descriptionPlaceholder")}
                {...createForm.register("description")}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">{t("homework.deadlineRequired")}</label>
              <input
                type="datetime-local"
                className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/30 transition-all"
                {...createForm.register("deadline")}
              />
              {createForm.formState.errors.deadline && (
                <p className="text-sm text-destructive">{createForm.formState.errors.deadline.message}</p>
              )}
            </div>

            <Input
              label={t("homework.attachmentUrl")}
              error={createForm.formState.errors.attachment?.message}
              placeholder="https://example.com/file.pdf"
              {...createForm.register("attachment")}
            />

            <DialogFooter className="gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setShowCreateDialog(false)}>{t("homework.cancel")}</Button>
              <Button
                type="submit"
                disabled={createHomework.isPending}
                className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white min-w-[140px]"
              >
                {createHomework.isPending ? (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" />{t("homework.creating")}</>
                ) : (
                  t("homework.createHomework")
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* === Edit Dialog === */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-center gap-3 mb-1">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg shadow-violet-500/20">
                <Edit className="h-5 w-5 text-white" />
              </div>
              <div>
                <DialogTitle className="text-xl">{t("homework.editHomework")}</DialogTitle>
                <DialogDescription>{t("homework.updateHomework")}</DialogDescription>
              </div>
            </div>
          </DialogHeader>
          <form onSubmit={editForm.handleSubmit(handleEdit)} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">{t("homework.lessonRequired")}</label>
              <select
                className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/30 transition-all"
                {...editForm.register("lesson")}
              >
                <option value="">{t("homework.selectLesson")}</option>
                {lessons.map((l: Lesson) => (
                  <option key={l.id} value={l.id}>{l.topic} ({l.lesson_date})</option>
                ))}
              </select>
              {editForm.formState.errors.lesson && (
                <p className="text-sm text-destructive">{editForm.formState.errors.lesson.message}</p>
              )}
            </div>

            <Input
              label={t("homework.titleRequired")}
              error={editForm.formState.errors.title?.message}
              placeholder={t("homework.titlePlaceholder")}
              {...editForm.register("title")}
            />

            <div className="space-y-2">
              <label className="text-sm font-medium">{t("homework.description")}</label>
              <textarea
                className="flex w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/30 min-h-[100px] transition-all resize-none"
                placeholder={t("homework.descriptionPlaceholder")}
                {...editForm.register("description")}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">{t("homework.deadlineRequired")}</label>
              <input
                type="datetime-local"
                className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/30 transition-all"
                {...editForm.register("deadline")}
              />
              {editForm.formState.errors.deadline && (
                <p className="text-sm text-destructive">{editForm.formState.errors.deadline.message}</p>
              )}
            </div>

            <Input
              label={t("homework.attachmentUrl")}
              error={editForm.formState.errors.attachment?.message}
              placeholder="https://example.com/file.pdf"
              {...editForm.register("attachment")}
            />

            <DialogFooter className="gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setShowEditDialog(false)}>{t("homework.cancel")}</Button>
              <Button
                type="submit"
                disabled={updateHomework.isPending}
                className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white min-w-[140px]"
              >
                {updateHomework.isPending ? (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" />{t("homework.saving")}</>
                ) : (
                  t("homework.saveChanges")
                )}
              </Button>
            </DialogFooter>
          </form>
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
                <DialogTitle className="text-lg">{t("homework.deleteHomework")}</DialogTitle>
                <DialogDescription>
                  {t("homework.deleteConfirm")}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
          {selected && (
            <div className="flex items-center gap-3 bg-muted/30 rounded-xl p-3.5">
              <div className="h-10 w-10 rounded-xl bg-violet-500/10 flex items-center justify-center shrink-0">
                <FileText className="h-5 w-5 text-violet-500" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-medium text-sm truncate">{selected.title}</p>
                <p className="text-xs text-muted-foreground truncate">{selected.lesson}</p>
              </div>
            </div>
          )}
          <p className="text-sm text-muted-foreground bg-destructive/5 rounded-xl p-3.5 border border-destructive/10">
            {t("homework.deleteWarning")}
          </p>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>{t("homework.cancel")}</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={deleteHomework.isPending}>
              {deleteHomework.isPending ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" />{t("homework.deleting")}</>
              ) : (
                t("homework.deleteHomework")
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  )
}
