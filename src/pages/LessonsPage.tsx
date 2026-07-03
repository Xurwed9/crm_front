import { useTranslation } from "react-i18next"
import { useState, useMemo } from "react"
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
  BookOpen,
  User,
  Calendar,
  Clock,
  GraduationCap,
  X,
  Wand2,
  AlertTriangle,
  CheckCircle2,
  PlayCircle,
  Layers,
  BookMarked,
  ChevronLeft,
  ChevronRight,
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
import { ITEMS_PER_PAGE } from "@/utils/constants"
import { useLessons, useCreateLesson, useUpdateLesson, useDeleteLesson, useGenerateLessons } from "@/hooks/useLessons"
import { useGroups } from "@/hooks/useGroups"
import type { Lesson } from "@/types/lesson"

const lessonSchema = z.object({
  group: z.string().min(1, "Group is required"),
  course: z.string().min(1, "Course is required"),
  teacher: z.string().min(1, "Teacher is required"),
  lesson_number: z.string().refine((v) => !isNaN(Number(v)) && Number(v) > 0, "Must be a positive number"),
  lesson_date: z.string().min(1, "Date is required"),
  start_time: z.string().min(1, "Start time is required"),
  end_time: z.string().min(1, "End time is required"),
  topic: z.string().min(1, "Topic is required"),
  description: z.string().optional().or(z.literal("")),
  lesson_type: z.string().optional(),
  status: z.string().optional(),
})

type LessonForm = z.infer<typeof lessonSchema>

const statusConfig: Record<string, { label: string; variant: "success" | "secondary" | "destructive" | "warning" | "default"; gradient: string; icon: React.ElementType }> = {
  planned: { label: "Planned", variant: "secondary", gradient: "from-blue-400 to-indigo-500", icon: Calendar },
  in_progress: { label: "In Progress", variant: "warning", gradient: "from-amber-400 to-orange-500", icon: PlayCircle },
  finished: { label: "Finished", variant: "success", gradient: "from-emerald-400 to-teal-500", icon: CheckCircle2 },
}

const lessonTypeColors: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  normal: "default",
  exam: "destructive",
  result: "secondary",
}

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.06, duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] as const } }),
}

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: { transition: { staggerChildren: 0.06 } },
}

const cardVariant = {
  hidden: { opacity: 0, y: 24, scale: 0.97 },
  visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] as const } },
  hover: { y: -4, transition: { duration: 0.25 } },
}

function StatCard({ label, value, icon: Icon, gradient, shadow, index }: {
  label: string; value: number; icon: React.ElementType; gradient: string; shadow: string; index: number
}) {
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

export function LessonsPage() {
  const { t } = useTranslation()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [searchInput, setSearchInput] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [typeFilter, setTypeFilter] = useState<string>("all")
  const [selected, setSelected] = useState<Lesson | null>(null)
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [showDetailDialog, setShowDetailDialog] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [showGenerateDialog, setShowGenerateDialog] = useState(false)
  const [generateGroupId, setGenerateGroupId] = useState("")

  const { data: lessons, isLoading, isError } = useLessons({ page, search })
  const { data: groups } = useGroups()
  const createLesson = useCreateLesson()
  const updateLesson = useUpdateLesson()
  const deleteLesson = useDeleteLesson()
  const generateLessons = useGenerateLessons()

  const totalPages = lessons ? Math.ceil(lessons.count / ITEMS_PER_PAGE) : 0

  const handleSearch = () => {
    setSearch(searchInput)
    setPage(1)
  }

  const handleSearchKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSearch()
  }

  const filtered = useMemo(() => {
    if (!lessons?.results) return []
    return lessons.results.filter((l) => {
      const q = search.toLowerCase()
      const matchesSearch = !q ||
        l.topic.toLowerCase().includes(q) ||
        l.group.toLowerCase().includes(q) ||
        l.course.toLowerCase().includes(q) ||
        l.teacher.toLowerCase().includes(q)
      const matchesStatus = statusFilter === "all" || l.status === statusFilter
      const matchesType = typeFilter === "all" || l.lesson_type === typeFilter
      return matchesSearch && matchesStatus && matchesType
    })
  }, [lessons, search, statusFilter, typeFilter])

  const stats = useMemo(() => {
    const all = lessons?.results || []
    return {
      total: lessons?.count ?? all.length,
      planned: all.filter((l) => l.status === "planned").length,
      inProgress: all.filter((l) => l.status === "in_progress").length,
      finished: all.filter((l) => l.status === "finished").length,
    }
  }, [lessons])

  // Create form
  const createForm = useForm<LessonForm>({
    resolver: zodResolver(lessonSchema),
    defaultValues: { lesson_type: "normal", status: "planned" },
  })

  const handleCreate = (data: LessonForm) => {
    const payload = {
      ...data,
      lesson_number: Number(data.lesson_number),
      description: data.description || undefined,
    }
    createLesson.mutate(payload as any, {
      onSuccess: () => { setShowCreateDialog(false); createForm.reset() },
    })
  }

  // Edit form
  const editForm = useForm<LessonForm>({
    resolver: zodResolver(lessonSchema),
  })

  const openEdit = (lesson: Lesson) => {
    setSelected(lesson)
    editForm.reset({
      group: lesson.group,
      course: lesson.course,
      teacher: lesson.teacher,
      lesson_number: String(lesson.lesson_number),
      lesson_date: lesson.lesson_date,
      start_time: lesson.start_time,
      end_time: lesson.end_time,
      topic: lesson.topic,
      description: "",
      lesson_type: lesson.lesson_type,
      status: lesson.status,
    })
    setShowEditDialog(true)
  }

  const handleEdit = (data: LessonForm) => {
    if (!selected) return
    const payload = { ...data, lesson_number: Number(data.lesson_number), description: data.description || undefined }
    updateLesson.mutate(
      { id: selected.id, data: payload as any },
      { onSuccess: () => { setShowEditDialog(false); setSelected(null) } },
    )
  }

  // Generate
  const handleGenerate = () => {
    const id = Number(generateGroupId)
    if (!id || isNaN(id)) return
    generateLessons.mutate({ group_id: id }, {
      onSuccess: () => { setShowGenerateDialog(false); setGenerateGroupId("") },
    })
  }

  // Detail / Delete
  const openDetail = (lesson: Lesson) => { setSelected(lesson); setShowDetailDialog(true) }
  const openDelete = (lesson: Lesson) => { setSelected(lesson); setShowDeleteDialog(true) }

  const handleDelete = () => {
    if (!selected) return
    deleteLesson.mutate(selected.id, {
      onSuccess: () => { setShowDeleteDialog(false); setSelected(null) },
    })
  }

  const statusFilters = [
    { value: "all", label: "All" },
    { value: "planned", label: "Planned" },
    { value: "in_progress", label: "In Progress" },
    { value: "finished", label: "Finished" },
  ]

  const typeFilters = [
    { value: "all", label: "All Types" },
    { value: "normal", label: "Normal" },
    { value: "exam", label: "Exam" },
    { value: "result", label: "Result" },
  ]

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8 pb-8">
      {/* === Header === */}
      <motion.div custom={0} variants={fadeUp} initial="hidden" animate="visible" className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/20 shrink-0">
            <BookMarked className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{t("lessons.title")}</h1>
            <p className="text-sm text-muted-foreground">{t("lessons.subtitle2")}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            onClick={() => setShowGenerateDialog(true)}
            className="border-blue-200 hover:border-blue-300 text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:border-blue-800 dark:hover:bg-blue-950"
          >
            <Wand2 className="mr-2 h-4 w-4" />
            {t("lessons.generate")}
          </Button>
          <Button
            onClick={() => setShowCreateDialog(true)}
            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg shadow-blue-500/20 transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/30"
            size="lg"
          >
            <Plus className="mr-2 h-4 w-4" />
            {t("lessons.addLesson")}
          </Button>
        </div>
      </motion.div>

      {/* === Stats === */}
      <motion.div initial="hidden" animate="visible" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label={t("lessons.totalLessons")} value={stats.total} icon={BookMarked} gradient="from-blue-500 to-purple-600" shadow="shadow-blue-500/10" index={0} />
        <StatCard label={t("lessons.planned")} value={stats.planned} icon={Calendar} gradient="from-blue-400 to-indigo-500" shadow="shadow-blue-400/10" index={1} />
        <StatCard label={t("lessons.inProgress")} value={stats.inProgress} icon={PlayCircle} gradient="from-amber-400 to-orange-500" shadow="shadow-amber-400/10" index={2} />
        <StatCard label={t("lessons.finished")} value={stats.finished} icon={CheckCircle2} gradient="from-emerald-400 to-teal-500" shadow="shadow-emerald-400/10" index={3} />
      </motion.div>

      {/* === Search + Filters === */}
      <motion.div custom={1} variants={fadeUp} initial="hidden" animate="visible" className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
          <Input
            placeholder={t("lessons.searchPlaceholder")}
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={handleSearchKeyDown}
            className="pl-10 h-11 bg-card border-muted/50 focus-visible:ring-blue-500/30 transition-all duration-200"
          />
          {searchInput && (
            <button onClick={() => { setSearchInput(""); setSearch(""); setPage(1) }} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground/60 hover:text-foreground transition-colors">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {statusFilters.map((f) => (
            <button
              key={f.value}
              onClick={() => setStatusFilter(f.value)}
              className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-all duration-200 whitespace-nowrap ${
                statusFilter === f.value
                  ? "bg-primary text-primary-foreground shadow-md"
                  : "bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              {f.label}
            </button>
          ))}
          <div className="w-px bg-border mx-1" />
          {typeFilters.map((f) => (
            <button
              key={f.value}
              onClick={() => setTypeFilter(f.value)}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 whitespace-nowrap ${
                typeFilter === f.value
                  ? "bg-blue-500/10 text-blue-600 shadow-sm"
                  : "bg-muted/30 text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </motion.div>

      {/* === Lessons List === */}
      <AnimatePresence mode="wait">
        {isLoading ? (
          <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <Card key={i} className="overflow-hidden border-0 shadow-sm">
                <CardContent className="p-5">
                  <div className="flex items-center gap-4">
                    <Skeleton className="h-12 w-12 rounded-xl shrink-0" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-1/3" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                    <div className="hidden sm:flex items-center gap-6">
                      <Skeleton className="h-3 w-20" />
                      <Skeleton className="h-3 w-16" />
                      <Skeleton className="h-3 w-16" />
                    </div>
                    <Skeleton className="h-7 w-20 rounded-lg" />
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
            <p className="text-lg font-medium text-destructive">Failed to load lessons</p>
            <p className="text-sm text-muted-foreground mt-1">Please check your connection and try again</p>
          </motion.div>
        ) : filtered.length === 0 ? (
          <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-16">
            <div className="h-20 w-20 rounded-3xl bg-gradient-to-br from-blue-500/10 to-purple-600/10 flex items-center justify-center mx-auto mb-5">
              <BookMarked className="h-10 w-10 text-blue-500/50" />
            </div>
            <p className="text-xl font-semibold text-muted-foreground">
              {search || statusFilter !== "all" || typeFilter !== "all" ? "No lessons match your filters" : "No lessons yet"}
            </p>
            <p className="text-sm text-muted-foreground/70 mt-1.5">
              {search || statusFilter !== "all" || typeFilter !== "all"
                ? "Try adjusting your search or filters"
                : "Create your first lesson to get started"
              }
            </p>
          </motion.div>
        ) : (
          <motion.div
            key="list"
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="space-y-3"
          >
            {filtered.map((lesson) => {
              const cfg = statusConfig[lesson.status] || statusConfig.planned
              const typeColor = lessonTypeColors[lesson.lesson_type] || "default"
              return (
                <motion.div key={lesson.id} variants={cardVariant} whileHover="hover">
                  <Card className="group overflow-hidden border-0 bg-card shadow-sm hover:shadow-lg transition-all duration-300">
                    <div className={`h-1 w-full bg-gradient-to-r ${cfg.gradient}`} />
                    <CardContent className="p-0">
                      <div className="flex items-center gap-4 p-4 sm:px-6 sm:py-5">
                        {/* Lesson number badge */}
                        <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-blue-500/10 to-purple-600/10 flex items-center justify-center shrink-0 ring-1 ring-border/50">
                          <span className="text-lg font-bold text-blue-600 dark:text-blue-400">
                            {lesson.lesson_number}
                          </span>
                        </div>

                        {/* Main content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <h3 className="font-semibold text-[15px] leading-tight truncate">{lesson.topic}</h3>
                              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5 text-xs text-muted-foreground">
                                <span className="flex items-center gap-1">
                                  <Layers className="h-3 w-3" />
                                  {lesson.group}
                                </span>
                                <span className="flex items-center gap-1">
                                  <BookOpen className="h-3 w-3" />
                                  {lesson.course}
                                </span>
                                <span className="flex items-center gap-1">
                                  <User className="h-3 w-3" />
                                  {lesson.teacher}
                                </span>
                              </div>
                            </div>
                            <div className="hidden md:flex items-center gap-3 shrink-0">
                              <Badge variant={typeColor} className="text-[10px] px-2 py-0.5 font-medium">
                                {lesson.lesson_type_display}
                              </Badge>
                            </div>
                          </div>

                          {/* Date/time row */}
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2.5 text-xs text-muted-foreground/80">
                            <span className="flex items-center gap-1.5">
                              <Calendar className="h-3.5 w-3.5" />
                              {lesson.lesson_date}
                            </span>
                            <span className="flex items-center gap-1.5">
                              <Clock className="h-3.5 w-3.5" />
                              {lesson.start_time.slice(0, 5)} - {lesson.end_time.slice(0, 5)}
                            </span>
                          </div>
                        </div>

                        {/* Status + actions */}
                        <div className="hidden sm:flex flex-col items-end gap-2 shrink-0">
                          <Badge variant={cfg.variant} className="text-[11px] px-2.5 py-0.5 font-medium whitespace-nowrap">
                            <cfg.icon className="h-3 w-3 mr-1 inline" />
                            {cfg.label}
                          </Badge>
                          <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                            <button onClick={() => openDetail(lesson)} className="h-8 w-8 rounded-lg hover:bg-primary/10 text-muted-foreground hover:text-primary transition-all flex items-center justify-center" title="View">
                              <Eye className="h-4 w-4" />
                            </button>
                            <button onClick={() => openEdit(lesson)} className="h-8 w-8 rounded-lg hover:bg-blue-500/10 text-muted-foreground hover:text-blue-500 transition-all flex items-center justify-center" title="Edit">
                              <Edit className="h-4 w-4" />
                            </button>
                            <button onClick={() => openDelete(lesson)} className="h-8 w-8 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-all flex items-center justify-center" title="Delete">
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>

                        {/* Mobile status */}
                        <div className="sm:hidden">
                          <Badge variant={cfg.variant} className="text-[10px] px-2 py-0.5">
                            <cfg.icon className="h-2.5 w-2.5 mr-0.5 inline" />
                            {cfg.label}
                          </Badge>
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
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Page {page} of {totalPages} ({lessons?.count} total)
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
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-center gap-3 mb-1">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
                <Plus className="h-5 w-5 text-white" />
              </div>
              <div>
                <DialogTitle className="text-xl">Add Lesson</DialogTitle>
                <DialogDescription>Schedule a new lesson</DialogDescription>
              </div>
            </div>
          </DialogHeader>
          <form onSubmit={createForm.handleSubmit(handleCreate)} className="space-y-4">
            <Input label="Topic *" placeholder="Lesson topic" error={createForm.formState.errors.topic?.message} {...createForm.register("topic")} />

            <div className="grid grid-cols-2 gap-4">
              <Input label="Group *" placeholder="e.g. Group A" error={createForm.formState.errors.group?.message} {...createForm.register("group")} />
              <Input label="Course *" placeholder="e.g. Math 101" error={createForm.formState.errors.course?.message} {...createForm.register("course")} />
            </div>

            <Input label="Teacher Full Name *" placeholder="e.g. John Doe" error={createForm.formState.errors.teacher?.message} {...createForm.register("teacher")} />
            <Input label="Lesson Number *" type="number" error={createForm.formState.errors.lesson_number?.message} {...createForm.register("lesson_number")} />

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Date *</label>
                <input type="date" className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 transition-all" {...createForm.register("lesson_date")} />
                {createForm.formState.errors.lesson_date && <p className="text-sm text-destructive">{createForm.formState.errors.lesson_date.message}</p>}
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Start *</label>
                <input type="time" className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 transition-all" {...createForm.register("start_time")} />
                {createForm.formState.errors.start_time && <p className="text-sm text-destructive">{createForm.formState.errors.start_time.message}</p>}
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">End *</label>
                <input type="time" className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 transition-all" {...createForm.register("end_time")} />
                {createForm.formState.errors.end_time && <p className="text-sm text-destructive">{createForm.formState.errors.end_time.message}</p>}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Description</label>
              <textarea className="flex w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 min-h-[70px] transition-all" placeholder="Lesson description (optional)" {...createForm.register("description")} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Lesson Type</label>
                <select className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 transition-all" {...createForm.register("lesson_type")}>
                  <option value="normal">Normal</option>
                  <option value="exam">Exam</option>
                  <option value="result">Result</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Status</label>
                <select className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 transition-all" {...createForm.register("status")}>
                  <option value="planned">Planned</option>
                  <option value="in_progress">In Progress</option>
                  <option value="finished">Finished</option>
                </select>
              </div>
            </div>

            <DialogFooter className="gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setShowCreateDialog(false)}>Cancel</Button>
              <Button type="submit" disabled={createLesson.isPending} className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white">
                {createLesson.isPending ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Creating...</> : "Create Lesson"}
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
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
                <Edit className="h-5 w-5 text-white" />
              </div>
              <div>
                <DialogTitle className="text-xl">Edit Lesson</DialogTitle>
                <DialogDescription>Update lesson information</DialogDescription>
              </div>
            </div>
          </DialogHeader>
          <form onSubmit={editForm.handleSubmit(handleEdit)} className="space-y-4">
            <Input label="Topic *" placeholder="Lesson topic" error={editForm.formState.errors.topic?.message} {...editForm.register("topic")} />

            <div className="grid grid-cols-2 gap-4">
              <Input label="Group *" placeholder="e.g. Group A" error={editForm.formState.errors.group?.message} {...editForm.register("group")} />
              <Input label="Course *" placeholder="e.g. Math 101" error={editForm.formState.errors.course?.message} {...editForm.register("course")} />
            </div>

            <Input label="Teacher Full Name *" placeholder="e.g. John Doe" error={editForm.formState.errors.teacher?.message} {...editForm.register("teacher")} />
            <Input label="Lesson Number *" type="number" error={editForm.formState.errors.lesson_number?.message} {...editForm.register("lesson_number")} />

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Date *</label>
                <input type="date" className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 transition-all" {...editForm.register("lesson_date")} />
                {editForm.formState.errors.lesson_date && <p className="text-sm text-destructive">{editForm.formState.errors.lesson_date.message}</p>}
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Start *</label>
                <input type="time" className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 transition-all" {...editForm.register("start_time")} />
                {editForm.formState.errors.start_time && <p className="text-sm text-destructive">{editForm.formState.errors.start_time.message}</p>}
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">End *</label>
                <input type="time" className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 transition-all" {...editForm.register("end_time")} />
                {editForm.formState.errors.end_time && <p className="text-sm text-destructive">{editForm.formState.errors.end_time.message}</p>}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Description</label>
              <textarea className="flex w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 min-h-[70px] transition-all" placeholder="Lesson description" {...editForm.register("description")} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Lesson Type</label>
                <select className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 transition-all" {...editForm.register("lesson_type")}>
                  <option value="normal">Normal</option>
                  <option value="exam">Exam</option>
                  <option value="result">Result</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Status</label>
                <select className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 transition-all" {...editForm.register("status")}>
                  <option value="planned">Planned</option>
                  <option value="in_progress">In Progress</option>
                  <option value="finished">Finished</option>
                </select>
              </div>
            </div>

            <DialogFooter className="gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setShowEditDialog(false)}>Cancel</Button>
              <Button type="submit" disabled={updateLesson.isPending} className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white">
                {updateLesson.isPending ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Saving...</> : "Save Changes"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* === Detail Dialog === */}
      <Dialog open={showDetailDialog} onOpenChange={setShowDetailDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle className="sr-only">Lesson Details</DialogTitle></DialogHeader>
          {selected && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
              {/* Header */}
              <div className="flex items-center gap-4">
                <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-blue-500/10 to-purple-600/10 flex items-center justify-center ring-1 ring-border/50 shrink-0">
                  <span className="text-2xl font-bold text-blue-600">{selected.lesson_number}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="text-xl font-bold truncate">{selected.topic}</h2>
                  <p className="text-sm text-muted-foreground mt-0.5">
                    {selected.course} &middot; {selected.group}
                  </p>
                </div>
              </div>

              {/* Info grid */}
              <div className="rounded-xl bg-muted/30 p-5 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-[11px] uppercase tracking-wider text-muted-foreground/70 flex items-center gap-1.5">
                      <GraduationCap className="h-3 w-3" /> Course
                    </p>
                    <p className="text-sm font-medium">{selected.course}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[11px] uppercase tracking-wider text-muted-foreground/70 flex items-center gap-1.5">
                      <Layers className="h-3 w-3" /> Group
                    </p>
                    <p className="text-sm font-medium">{selected.group}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[11px] uppercase tracking-wider text-muted-foreground/70 flex items-center gap-1.5">
                      <User className="h-3 w-3" /> Teacher
                    </p>
                    <p className="text-sm font-medium">{selected.teacher}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[11px] uppercase tracking-wider text-muted-foreground/70 flex items-center gap-1.5">
                      <Calendar className="h-3 w-3" /> Date
                    </p>
                    <p className="text-sm font-medium">{selected.lesson_date}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[11px] uppercase tracking-wider text-muted-foreground/70 flex items-center gap-1.5">
                      <Clock className="h-3 w-3" /> Start
                    </p>
                    <p className="text-sm font-medium">{selected.start_time.slice(0, 5)}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[11px] uppercase tracking-wider text-muted-foreground/70 flex items-center gap-1.5">
                      <Clock className="h-3 w-3" /> End
                    </p>
                    <p className="text-sm font-medium">{selected.end_time.slice(0, 5)}</p>
                  </div>
                </div>

                <div className="flex gap-3 pt-1">
                  <div className="space-y-1">
                    <p className="text-[11px] uppercase tracking-wider text-muted-foreground/70">Type</p>
                    <Badge variant={lessonTypeColors[selected.lesson_type] || "default"} className="text-xs">
                      {selected.lesson_type_display}
                    </Badge>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[11px] uppercase tracking-wider text-muted-foreground/70">Status</p>
                    <Badge variant={statusConfig[selected.status]?.variant || "default"} className="text-xs">
                      {selected.status_display}
                    </Badge>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3">
                <Button variant="outline" className="flex-1" onClick={() => { setShowDetailDialog(false); openEdit(selected) }}>
                  <Edit className="mr-2 h-4 w-4" /> Edit
                </Button>
                <Button variant="destructive" className="flex-1" onClick={() => { setShowDetailDialog(false); openDelete(selected) }}>
                  <Trash2 className="mr-2 h-4 w-4" /> Delete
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
                <DialogTitle className="text-lg">Delete Lesson</DialogTitle>
                <DialogDescription>Are you sure you want to delete this lesson?</DialogDescription>
              </div>
            </div>
          </DialogHeader>
          {selected && (
            <div className="flex items-center gap-3 bg-muted/30 rounded-xl p-3.5">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-500/10 to-purple-600/10 flex items-center justify-center shrink-0">
                <span className="text-base font-bold text-blue-600">#{selected.lesson_number}</span>
              </div>
              <div className="min-w-0">
                <p className="font-medium text-sm truncate">{selected.topic}</p>
                <p className="text-xs text-muted-foreground">{selected.course} &middot; {selected.lesson_date}</p>
              </div>
            </div>
          )}
          <p className="text-sm text-muted-foreground bg-destructive/5 rounded-xl p-3.5 border border-destructive/10">
            This action cannot be undone. The lesson will be permanently removed.
          </p>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={deleteLesson.isPending}>
              {deleteLesson.isPending ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Deleting...</> : "Delete Lesson"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* === Generate Dialog === */}
      <Dialog open={showGenerateDialog} onOpenChange={setShowGenerateDialog}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <div className="flex items-center gap-3 mb-1">
              <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-lg shadow-amber-500/20">
                <Wand2 className="h-6 w-6 text-white" />
              </div>
              <div>
                <DialogTitle className="text-lg">Generate Lessons</DialogTitle>
                <DialogDescription>Auto-create lessons for a group</DialogDescription>
              </div>
            </div>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Group</label>
              <select
                className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 transition-all"
                value={generateGroupId}
                onChange={(e) => setGenerateGroupId(e.target.value)}
              >
                <option value="">Select a group</option>
                {(groups?.results || []).map((g) => (
                  <option key={g.id} value={g.id}>{g.name}</option>
                ))}
              </select>
              <p className="text-xs text-muted-foreground">
                Lessons will be generated based on the group&apos;s schedule
              </p>
            </div>
            <DialogFooter className="gap-2 pt-2">
              <Button variant="outline" onClick={() => { setShowGenerateDialog(false); setGenerateGroupId("") }}>Cancel</Button>
              <Button
                onClick={handleGenerate}
                disabled={!generateGroupId || generateLessons.isPending}
                className="bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white"
              >
                {generateLessons.isPending ? (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Generating...</>
                ) : (
                  <><Wand2 className="mr-2 h-4 w-4" />Generate Lessons</>
                )}
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>
    </motion.div>
  )
}
