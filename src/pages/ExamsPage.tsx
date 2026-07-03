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
  Target,
  TrendingUp,
  Award,
  CheckCircle2,
  Timer,
  AlertCircle,
  Download,
  Filter,
  ClipboardList,
  Percent,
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
  useExams,
  useCreateExam,
  useUpdateExam,
  useDeleteExam,
  useExamResults,
} from "@/hooks/useExams"
import { useLessons } from "@/hooks/useLessons"
import { ITEMS_PER_PAGE } from "@/utils/constants"
import type { Exam, ExamCreate, ExamUpdate } from "@/types/exam"
import type { Lesson } from "@/types/lesson"

const examSchema = z.object({
  lesson: z.string().min(1, "Lesson is required"),
  title: z.string().min(1, "Title is required"),
  description: z.string().optional().or(z.literal("")),
  maximum_score: z.string().refine((v) => !isNaN(Number(v)) && Number(v) > 0, "Must be a positive number"),
  passing_score: z.string().refine((v) => !isNaN(Number(v)) && Number(v) >= 0, "Must be a valid number"),
  date: z.string().min(1, "Date is required"),
})

type ExamForm = z.infer<typeof examSchema>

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

function getExamStatus(date: string): {
  label: string
  variant: "success" | "warning" | "destructive" | "secondary"
  icon: typeof Calendar
} {
  const now = new Date()
  const examDate = new Date(date)
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const examDay = new Date(examDate.getFullYear(), examDate.getMonth(), examDate.getDate())
  const diffTime = examDay.getTime() - today.getTime()
  const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24))

  if (diffDays < 0) return { label: "Finished", variant: "secondary", icon: CheckCircle2 }
  if (diffDays === 0) return { label: "Today", variant: "warning", icon: Timer }
  return { label: "Upcoming", variant: "success", icon: Calendar }
}

function getExamStatusLabel(label: string, t: (key: string) => string): string {
  switch (label) {
    case "Finished": return t("exams.finished")
    case "Today": return t("exams.today")
    case "Upcoming": return t("exams.upcoming")
    default: return label
  }
}

function getScoreColor(score: number, maximum: number): string {
  const pct = (score / maximum) * 100
  if (pct >= 80) return "text-emerald-500"
  if (pct >= 60) return "text-blue-500"
  if (pct >= 40) return "text-amber-500"
  return "text-red-500"
}

function getScoreBg(score: number, maximum: number): string {
  const pct = (score / maximum) * 100
  if (pct >= 80) return "bg-emerald-500"
  if (pct >= 60) return "bg-blue-500"
  if (pct >= 40) return "bg-amber-500"
  return "bg-red-500"
}

export function ExamsPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [searchInput, setSearchInput] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [selected, setSelected] = useState<Exam | null>(null)
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)

  const { data, isLoading, isError } = useExams({ page, search })
  const { data: resultsData } = useExamResults({})
  const { data: lessonsData } = useLessons({})
  const createExam = useCreateExam()
  const updateExam = useUpdateExam()
  const deleteExam = useDeleteExam()

  const lessons = useMemo(() => lessonsData?.results || [], [lessonsData])
  const allResults = useMemo(() => resultsData?.results || [], [resultsData])

  const exams = useMemo(() => {
    if (!data?.results) return []
    return data.results.filter((e) => {
      const q = search.toLowerCase()
      const matchesSearch =
        !q ||
        e.title?.toLowerCase().includes(q) ||
        e.lesson?.toLowerCase().includes(q)

      const status = getExamStatus(e.date).label.toLowerCase()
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
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    return {
      total: data?.count ?? all.length,
      upcoming: all.filter((e) => {
        const d = new Date(e.date)
        const examDay = new Date(d.getFullYear(), d.getMonth(), d.getDate())
        return examDay.getTime() >= today.getTime()
      }).length,
      finished: all.filter((e) => {
        const d = new Date(e.date)
        const examDay = new Date(d.getFullYear(), d.getMonth(), d.getDate())
        return examDay.getTime() < today.getTime()
      }).length,
      averageScore: allResults.length > 0
        ? Math.round((allResults.reduce((a, r) => a + r.score, 0) / allResults.length) * 10) / 10
        : 0,
      passRate: (() => {
        if (allResults.length === 0) return 0
        const passed = allResults.filter((r) => {
          const examObj = all.find((e) => e.title === r.exam)
          return examObj ? r.score >= examObj.passing_score : true
        }).length
        return Math.round((passed / allResults.length) * 100)
      })(),
    }
  }, [data, allResults])

  // Create form
  const createForm = useForm<ExamForm>({
    resolver: zodResolver(examSchema),
    defaultValues: { description: "", maximum_score: "100", passing_score: "60" },
  })

  const handleCreate = (formData: ExamForm) => {
    const payload: ExamCreate = {
      lesson: Number(formData.lesson),
      title: formData.title,
      description: formData.description || undefined,
      maximum_score: Number(formData.maximum_score),
      passing_score: Number(formData.passing_score),
      date: formData.date,
    }
    createExam.mutate(payload, {
      onSuccess: () => {
        setShowCreateDialog(false)
        createForm.reset()
      },
    })
  }

  // Edit form
  const editForm = useForm<ExamForm>({
    resolver: zodResolver(examSchema),
  })

  const openEdit = (exam: Exam) => {
    setSelected(exam)
    const lessonObj = lessons.find(
      (l: Lesson) => l.topic === exam.lesson || l.id.toString() === exam.lesson,
    )
    editForm.reset({
      lesson: lessonObj ? String(lessonObj.id) : "",
      title: exam.title || "",
      description: exam.description || "",
      maximum_score: String(exam.maximum_score),
      passing_score: String(exam.passing_score),
      date: exam.date ? exam.date.split("T")[0] : "",
    })
    setShowEditDialog(true)
  }

  const handleEdit = (formData: ExamForm) => {
    if (!selected) return
    const payload: ExamUpdate = {
      lesson: Number(formData.lesson),
      title: formData.title,
      description: formData.description || undefined,
      maximum_score: Number(formData.maximum_score),
      passing_score: Number(formData.passing_score),
      date: formData.date,
    }
    updateExam.mutate(
      { id: selected.id, data: payload },
      { onSuccess: () => { setShowEditDialog(false); setSelected(null) } },
    )
  }

  // Delete
  const openDelete = (exam: Exam) => {
    setSelected(exam)
    setShowDeleteDialog(true)
  }

  const handleDelete = () => {
    if (!selected) return
    deleteExam.mutate(selected.id, {
      onSuccess: () => { setShowDeleteDialog(false); setSelected(null) },
    })
  }

  const statusFilters = [
    { value: "all", label: t("exams.all") },
    { value: "upcoming", label: t("exams.upcoming") },
    { value: "today", label: t("exams.today") },
    { value: "finished", label: t("exams.finished") },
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
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-rose-500 to-pink-600 flex items-center justify-center shadow-lg shadow-rose-500/20 ring-1 ring-white/10">
              <ClipboardList className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-rose-600 to-pink-600 bg-clip-text text-transparent">
                {t("exams.title")}
              </h1>
              <p className="text-sm text-muted-foreground">{t("exams.subtitle")}</p>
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
            {t("exams.exportResults")}
          </Button>
          <Button
            onClick={() => setShowCreateDialog(true)}
            className="bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-700 hover:to-pink-700 text-white shadow-lg shadow-rose-500/20 transition-all duration-300 hover:shadow-xl hover:shadow-rose-500/30"
            size="lg"
          >
            <Plus className="mr-2 h-4 w-4" />
            {t("exams.createExam")}
          </Button>
        </div>
      </motion.div>

      {/* === Stats Cards === */}
      <motion.div
        initial="hidden"
        animate="visible"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5"
      >
        {[
          { label: t("exams.statTotalExams"), statKey: "totalExams", value: stats.total, icon: ClipboardList, gradient: "from-rose-500 to-pink-600", shadow: "shadow-rose-500/10" },
          { label: t("exams.statUpcoming"), statKey: "upcoming", value: stats.upcoming, icon: Calendar, gradient: "from-emerald-500 to-teal-600", shadow: "shadow-emerald-500/10" },
          { label: t("exams.statFinished"), statKey: "finished", value: stats.finished, icon: CheckCircle2, gradient: "from-blue-500 to-cyan-600", shadow: "shadow-blue-500/10" },
          { label: t("exams.statAvgScore"), statKey: "avgScore", value: stats.averageScore, icon: TrendingUp, gradient: "from-violet-500 to-purple-600", shadow: "shadow-violet-500/10", suffix: "" },
          { label: t("exams.statPassRate"), statKey: "passRate", value: `${stats.passRate}%`, icon: Percent, gradient: "from-amber-500 to-orange-600", shadow: "shadow-amber-500/10" },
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
                            stat.statKey === "avgScore" && stats.averageScore > 0
                              ? stats.averageScore >= 80 ? "text-emerald-500" : stats.averageScore >= 60 ? "text-blue-500" : stats.averageScore >= 40 ? "text-amber-500" : "text-red-500"
                              : stat.statKey === "passRate" && stats.passRate >= 80 ? "text-emerald-500" : stat.statKey === "passRate" && stats.passRate >= 60 ? "text-blue-500" : stat.statKey === "passRate" && stats.passRate >= 40 ? "text-amber-500" : ""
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
              placeholder={t("exams.searchPlaceholder")}
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyDown={handleSearchKeyDown}
              className="pl-10 h-11 bg-card border-muted/50 focus-visible:ring-rose-500/30 transition-all duration-200 rounded-xl"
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
                    ? "bg-gradient-to-r from-rose-600 to-pink-600 text-white shadow-md shadow-rose-500/20"
                    : "bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </motion.div>

      {/* === Exams Grid === */}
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
                      <Skeleton className="h-3 w-2/3" />
                    </div>
                    <Skeleton className="h-4 w-full rounded-full" />
                    <div className="flex gap-2">
                      <Skeleton className="h-6 w-20 rounded-full" />
                      <Skeleton className="h-6 w-24 rounded-full" />
                    </div>
                  </div>
                  <div className="px-5 py-3 border-t bg-muted/20 flex justify-between">
                    <Skeleton className="h-3 w-24" />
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
            <p className="text-xl font-semibold text-destructive">{t("exams.failedLoad")}</p>
            <p className="text-sm text-muted-foreground mt-1.5">{t("exams.connectionError")}</p>
          </motion.div>
        ) : exams.length === 0 ? (
          <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20">
            <div className="h-24 w-24 rounded-3xl bg-gradient-to-br from-rose-500/10 to-pink-600/10 flex items-center justify-center mx-auto mb-6">
              <ClipboardList className="h-12 w-12 text-rose-500/40" />
            </div>
            <p className="text-2xl font-semibold text-muted-foreground">
              {search || statusFilter !== "all"
                ? t("exams.noResults")
                : t("exams.noExams")}
            </p>
            <p className="text-sm text-muted-foreground/70 mt-2 max-w-md mx-auto">
              {search || statusFilter !== "all"
                ? t("exams.adjustFilters")
                : t("exams.createFirst")}
            </p>
            {!search && statusFilter === "all" && (
              <Button
                onClick={() => setShowCreateDialog(true)}
                className="mt-6 bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-700 hover:to-pink-700 text-white shadow-lg"
              >
                <Plus className="mr-2 h-4 w-4" />
                {t("exams.createExam")}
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
            {exams.map((exam: Exam) => {
              const status = getExamStatus(exam.date)
              const StatusIcon = status.icon
              const examResultsForThis = allResults.filter((r) => r.exam === exam.title)
              const passCount = examResultsForThis.filter(
                (r) => r.score >= exam.passing_score,
              ).length
              const passRate = examResultsForThis.length > 0
                ? Math.round((passCount / examResultsForThis.length) * 100)
                : 0
              const avgScore = examResultsForThis.length > 0
                ? Math.round(examResultsForThis.reduce((a, r) => a + r.score, 0) / examResultsForThis.length)
                : 0

              return (
                <motion.div key={exam.id} variants={cardVariants} whileHover="hover" layout>
                  <Card className="group overflow-hidden border-0 bg-card shadow-md hover:shadow-xl transition-all duration-300 h-full flex flex-col rounded-2xl relative">
                    <div className={`h-1.5 w-full shrink-0 ${
                      status.label === "Finished" ? "bg-blue-500" :
                      status.label === "Today" ? "bg-amber-500" :
                      "bg-emerald-500"
                    }`} />

                    <CardContent className="p-0 flex flex-col h-full">
                      <div className="p-5 pb-4">
                        {/* Title row */}
                        <div className="flex items-start gap-3 mb-3">
                          <div className={`shrink-0 h-10 w-10 rounded-xl flex items-center justify-center ${
                            status.label === "Finished" ? "bg-blue-500/10" :
                            status.label === "Today" ? "bg-amber-500/10" :
                            "bg-emerald-500/10"
                          }`}>
                            <ClipboardList className={`h-5 w-5 ${
                              status.label === "Finished" ? "text-blue-500" :
                              status.label === "Today" ? "text-amber-500" :
                              "text-emerald-500"
                            }`} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="font-semibold text-[15px] leading-tight truncate">{exam.title}</p>
                            <div className="flex items-center gap-1.5 mt-0.5">
                              <BookOpen className="h-3 w-3 text-muted-foreground/60 shrink-0" />
                              <p className="text-xs text-muted-foreground/70 truncate">{exam.lesson}</p>
                            </div>
                          </div>
                        </div>

                        {/* Score info */}
                        <div className="flex items-center gap-4 mb-3 text-xs">
                          <span className="flex items-center gap-1 text-muted-foreground/70">
                            <Target className="h-3.5 w-3.5" />
                            {t("exams.max")} <strong>{exam.maximum_score}</strong>
                          </span>
                          <span className="flex items-center gap-1 text-muted-foreground/70">
                            <Award className="h-3.5 w-3.5" />
                            {t("exams.pass")} <strong>{exam.passing_score}</strong>
                          </span>
                        </div>

                        {/* Pass rate bar */}
                        {examResultsForThis.length > 0 && (
                          <div className="mb-3">
                            <div className="flex items-center justify-between text-xs mb-1.5">
                              <span className="text-muted-foreground/70">{t("exams.passRate")}</span>
                              <span className="font-semibold">{passRate}%</span>
                            </div>
                            <div className="h-2 rounded-full bg-muted overflow-hidden">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${passRate}%` }}
                                transition={{ duration: 1, ease: [0.25, 0.46, 0.45, 0.94] }}
                                className={`h-full rounded-full ${
                                  passRate >= 80 ? "bg-emerald-500" :
                                  passRate >= 60 ? "bg-blue-500" :
                                  passRate >= 40 ? "bg-amber-500" :
                                  "bg-red-500"
                                }`}
                              />
                            </div>
                          </div>
                        )}

                        {/* Status + Date */}
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge
                            variant={status.variant}
                            className="flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-medium"
                          >
                            <StatusIcon className="h-3.5 w-3.5" />
                            {getExamStatusLabel(status.label, t)}
                          </Badge>
                          <span className="text-xs text-muted-foreground/70 flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5" />
                            {new Date(exam.date).toLocaleDateString("en-US", {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                            })}
                          </span>
                          {examResultsForThis.length > 0 && (
                            <span className="text-xs text-muted-foreground/60 ml-auto">
                              {examResultsForThis.length} {t(examResultsForThis.length === 1 ? "exams.result" : "exams.results")}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Footer */}
                      <div className="mt-auto px-5 py-3 border-t bg-muted/10 flex items-center justify-between">
                        {avgScore > 0 ? (
                          <span className={`text-xs font-semibold ${getScoreColor(avgScore, exam.maximum_score)}`}>
                            {t("exams.avg")} {avgScore}/{exam.maximum_score}
                          </span>
                        ) : (
                          <span className="text-xs text-muted-foreground/50">{t("exams.noResultsYet")}</span>
                        )}
                        <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                          <button
                            onClick={() => navigate(`/exams/${exam.id}`)}
                            className="h-8 w-8 rounded-lg hover:bg-primary/10 text-muted-foreground hover:text-primary transition-all flex items-center justify-center"
                            title={t("exams.viewDetails")}
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => openEdit(exam)}
                            className="h-8 w-8 rounded-lg hover:bg-rose-500/10 text-muted-foreground hover:text-rose-500 transition-all flex items-center justify-center"
                            title={t("exams.edit")}
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => openDelete(exam)}
                            className="h-8 w-8 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-all flex items-center justify-center"
                            title={t("exams.delete")}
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
            {t("exams.page")} {page} {t("exams.of")} {totalPages}
            <span className="ml-1.5 text-muted-foreground/60">({data?.count} {t("exams.totalRecords")})</span>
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
              {t("exams.previous")}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="rounded-xl"
            >
              {t("exams.next")}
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
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-rose-500 to-pink-600 flex items-center justify-center shadow-lg shadow-rose-500/20">
                <Plus className="h-5 w-5 text-white" />
              </div>
              <div>
                <DialogTitle className="text-xl">{t("exams.createExam")}</DialogTitle>
                <DialogDescription>{t("exams.scheduleExam")}</DialogDescription>
              </div>
            </div>
          </DialogHeader>
          <form onSubmit={createForm.handleSubmit(handleCreate)} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">{t("exams.lessonRequired")}</label>
              <select
                className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/30 transition-all"
                {...createForm.register("lesson")}
              >
                <option value="">{t("exams.selectLesson")}</option>
                {lessons.map((l: Lesson) => (
                  <option key={l.id} value={l.id}>{l.topic} ({l.lesson_date})</option>
                ))}
              </select>
              {createForm.formState.errors.lesson && (
                <p className="text-sm text-destructive">{createForm.formState.errors.lesson.message}</p>
              )}
            </div>

            <Input
              label={t("exams.titleRequired")}
              error={createForm.formState.errors.title?.message}
              placeholder={t("exams.examTitle")}
              {...createForm.register("title")}
            />

            <div className="space-y-2">
              <label className="text-sm font-medium">{t("exams.description")}</label>
              <textarea
                className="flex w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/30 min-h-[80px] transition-all resize-none"
                placeholder={t("exams.examDescription")}
                {...createForm.register("description")}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Input
                label={t("exams.maximumScore")}
                type="number"
                error={createForm.formState.errors.maximum_score?.message}
                placeholder={t("exams.placeholder100")}
                {...createForm.register("maximum_score")}
              />
              <Input
                label={t("exams.passingScore")}
                type="number"
                error={createForm.formState.errors.passing_score?.message}
                placeholder={t("exams.placeholder60")}
                {...createForm.register("passing_score")}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">{t("exams.examDate")}</label>
              <input
                type="date"
                className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/30 transition-all"
                {...createForm.register("date")}
              />
              {createForm.formState.errors.date && (
                <p className="text-sm text-destructive">{createForm.formState.errors.date.message}</p>
              )}
            </div>

            <DialogFooter className="gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setShowCreateDialog(false)}>{t("exams.cancel")}</Button>
              <Button
                type="submit"
                disabled={createExam.isPending}
                className="bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-700 hover:to-pink-700 text-white min-w-[140px]"
              >
                {createExam.isPending ? (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" />{t("exams.creating")}</>
                ) : (
                  t("exams.createExam")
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
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-rose-500 to-pink-600 flex items-center justify-center shadow-lg shadow-rose-500/20">
                <Edit className="h-5 w-5 text-white" />
              </div>
              <div>
                <DialogTitle className="text-xl">{t("exams.editExam")}</DialogTitle>
                <DialogDescription>{t("exams.updateExam")}</DialogDescription>
              </div>
            </div>
          </DialogHeader>
          <form onSubmit={editForm.handleSubmit(handleEdit)} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">{t("exams.lessonRequired")}</label>
              <select
                className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/30 transition-all"
                {...editForm.register("lesson")}
              >
                <option value="">{t("exams.selectLesson")}</option>
                {lessons.map((l: Lesson) => (
                  <option key={l.id} value={l.id}>{l.topic} ({l.lesson_date})</option>
                ))}
              </select>
              {editForm.formState.errors.lesson && (
                <p className="text-sm text-destructive">{editForm.formState.errors.lesson.message}</p>
              )}
            </div>

            <Input
              label={t("exams.titleRequired")}
              error={editForm.formState.errors.title?.message}
              placeholder={t("exams.examTitle")}
              {...editForm.register("title")}
            />

            <div className="space-y-2">
              <label className="text-sm font-medium">{t("exams.description")}</label>
              <textarea
                className="flex w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/30 min-h-[80px] transition-all resize-none"
                placeholder={t("exams.examDescription")}
                {...editForm.register("description")}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Input
                label={t("exams.maximumScore")}
                type="number"
                error={editForm.formState.errors.maximum_score?.message}
                placeholder={t("exams.placeholder100")}
                {...editForm.register("maximum_score")}
              />
              <Input
                label={t("exams.passingScore")}
                type="number"
                error={editForm.formState.errors.passing_score?.message}
                placeholder={t("exams.placeholder60")}
                {...editForm.register("passing_score")}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">{t("exams.examDate")}</label>
              <input
                type="date"
                className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/30 transition-all"
                {...editForm.register("date")}
              />
              {editForm.formState.errors.date && (
                <p className="text-sm text-destructive">{editForm.formState.errors.date.message}</p>
              )}
            </div>

            <DialogFooter className="gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setShowEditDialog(false)}>{t("exams.cancel")}</Button>
              <Button
                type="submit"
                disabled={updateExam.isPending}
                className="bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-700 hover:to-pink-700 text-white min-w-[140px]"
              >
                {updateExam.isPending ? (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" />{t("exams.saving")}</>
                ) : (
                  t("exams.saveChanges")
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
                <DialogTitle className="text-lg">{t("exams.deleteExam")}</DialogTitle>
                <DialogDescription>
                  {t("exams.deleteConfirm")}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
          {selected && (
            <div className="flex items-center gap-3 bg-muted/30 rounded-xl p-3.5">
              <div className="h-10 w-10 rounded-xl bg-rose-500/10 flex items-center justify-center shrink-0">
                <ClipboardList className="h-5 w-5 text-rose-500" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-medium text-sm truncate">{selected.title}</p>
                <p className="text-xs text-muted-foreground truncate">{selected.lesson}</p>
              </div>
            </div>
          )}
          <p className="text-sm text-muted-foreground bg-destructive/5 rounded-xl p-3.5 border border-destructive/10">
            {t("exams.deleteWarning")}
          </p>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>{t("exams.cancel")}</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={deleteExam.isPending}>
              {deleteExam.isPending ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" />{t("exams.deleting")}</>
              ) : (
                t("exams.deleteExam")
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  )
}
