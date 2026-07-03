import { useState, useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useParams, useNavigate } from "react-router-dom"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useTranslation } from "react-i18next"
import {
  ArrowLeft,
  Loader2,
  Calendar,
  BookOpen,
  Target,
  Award,
  AlertTriangle,
  ClipboardList,
  TrendingUp,
  User,
  MessageSquare,
  Plus,
  Edit,
  Trash2,
  Percent,
  CheckCircle2,
  XCircle,
  Users,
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
import {
  useExamDetailQuery,
  useExamResults,
  useCreateExamResult,
  useUpdateExamResult,
  useDeleteExamResult,
} from "@/hooks/useExams"
import { useStudents } from "@/hooks/useStudents"
import type { ExamResult, ExamResultCreate, ExamResultUpdate } from "@/types/exam"
import type { Student } from "@/types/user"

const resultSchema = z.object({
  exam: z.string().min(1, "Exam is required"),
  student: z.string().min(1, "Student is required"),
  score: z.string().refine(
    (v) => !isNaN(Number(v)) && Number(v) >= 0,
    "Score must be a valid number",
  ),
  comment: z.string().optional().or(z.literal("")),
})

type ResultForm = z.infer<typeof resultSchema>

function getInitials(name: string) {
  if (!name) return "?"
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) || "?"
}

function getAvatarColor(name: string) {
  const gradients = [
    "from-blue-500 to-purple-600",
    "from-emerald-500 to-teal-600",
    "from-orange-500 to-pink-600",
    "from-cyan-500 to-blue-600",
    "from-rose-500 to-red-600",
    "from-violet-500 to-indigo-600",
    "from-amber-500 to-yellow-600",
    "from-lime-500 to-green-600",
  ]
  const idx = (name?.length || 0) % gradients.length
  return gradients[idx]
}

function getScoreLevel(score: number, maximum: number): {
  label: string
  color: string
  bg: string
  bar: string
  text: string
} {
  const pct = maximum > 0 ? (score / maximum) * 100 : 0
  if (pct >= 80) return { label: "Excellent", color: "text-emerald-500", bg: "bg-emerald-500/10 border-emerald-500/20", bar: "bg-emerald-500", text: "text-emerald-500" }
  if (pct >= 60) return { label: "Good", color: "text-blue-500", bg: "bg-blue-500/10 border-blue-500/20", bar: "bg-blue-500", text: "text-blue-500" }
  if (pct >= 40) return { label: "Average", color: "text-amber-500", bg: "bg-amber-500/10 border-amber-500/20", bar: "bg-amber-500", text: "text-amber-500" }
  return { label: "Failed", color: "text-red-500", bg: "bg-red-500/10 border-red-500/20", bar: "bg-red-500", text: "text-red-500" }
}

export function ExamDetailPage() {
  const { t } = useTranslation()
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const examId = Number(id)

  const { data: exam, isLoading: examLoading, isError: examError } = useExamDetailQuery(examId)
  const { data: resultsData, isLoading: resultsLoading } = useExamResults({})
  const { data: studentsData } = useStudents({})
  const createResult = useCreateExamResult()
  const updateResult = useUpdateExamResult()
  const deleteResult = useDeleteExamResult()

  const [selectedResult, setSelectedResult] = useState<ExamResult | null>(null)
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)

  const students = useMemo(() => studentsData?.results || [], [studentsData])

  const results = useMemo(() => {
    if (!resultsData?.results || !exam) return []
    return resultsData.results.filter(
      (r) => r.exam === exam.title || r.exam === String(exam.id),
    )
  }, [resultsData, exam])

  const stats = useMemo(() => {
    const total = results.length
    if (total === 0 || !exam) return { total: 0, passed: 0, failed: 0, average: 0, passRate: 0, maxScore: 0, minScore: 0 }
    const scores = results.map((r) => r.score)
    const passed = results.filter((r) => r.score >= exam.passing_score).length
    return {
      total,
      passed,
      failed: total - passed,
      average: Math.round((scores.reduce((a, b) => a + b, 0) / total) * 10) / 10,
      passRate: Math.round((passed / total) * 100),
      maxScore: Math.max(...scores),
      minScore: Math.min(...scores),
    }
  }, [results, exam])

  // Create form
  const createForm = useForm<ResultForm>({
    resolver: zodResolver(resultSchema),
    defaultValues: { exam: String(examId), comment: "" },
  })

  const handleCreate = (formData: ResultForm) => {
    if (!exam) return
    const payload: ExamResultCreate = {
      exam: Number(formData.exam),
      student: Number(formData.student),
      score: Number(formData.score),
      comment: formData.comment || undefined,
    }
    createResult.mutate(payload, {
      onSuccess: () => {
        setShowCreateDialog(false)
        createForm.reset()
      },
    })
  }

  // Edit form
  const editForm = useForm<ResultForm>({
    resolver: zodResolver(resultSchema),
  })

  const openEditResult = (result: ExamResult) => {
    setSelectedResult(result)
    const studentObj = students.find(
      (s: Student) => `${s.first_name} ${s.last_name}` === result.student || s.id.toString() === result.student,
    )
    editForm.reset({
      exam: String(examId),
      student: studentObj ? String(studentObj.id) : "",
      score: String(result.score),
      comment: result.comment || "",
    })
    setShowEditDialog(true)
  }

  const handleEditResult = (formData: ResultForm) => {
    if (!selectedResult) return
    const payload: ExamResultUpdate = {
      exam: Number(formData.exam),
      student: Number(formData.student),
      score: Number(formData.score),
      comment: formData.comment || undefined,
    }
    updateResult.mutate(
      { id: selectedResult.id, data: payload },
      { onSuccess: () => { setShowEditDialog(false); setSelectedResult(null) } },
    )
  }

  // Delete
  const openDeleteResult = (result: ExamResult) => {
    setSelectedResult(result)
    setShowDeleteDialog(true)
  }

  const handleDeleteResult = () => {
    if (!selectedResult) return
    deleteResult.mutate(selectedResult.id, {
      onSuccess: () => { setShowDeleteDialog(false); setSelectedResult(null) },
    })
  }

  const watchScoreCreate = createForm.watch("score")
  const watchMaxCreate = exam?.maximum_score || 100
  const scorePctCreate = watchScoreCreate && !isNaN(Number(watchScoreCreate))
    ? Math.min(100, Math.max(0, (Number(watchScoreCreate) / watchMaxCreate) * 100))
    : 0
  const isPassingCreate = exam ? Number(watchScoreCreate || 0) >= exam.passing_score : false

  const watchScoreEdit = editForm.watch("score")
  const scorePctEdit = watchScoreEdit && !isNaN(Number(watchScoreEdit))
    ? Math.min(100, Math.max(0, (Number(watchScoreEdit) / watchMaxCreate) * 100))
    : 0
  const isPassingEdit = exam ? Number(watchScoreEdit || 0) >= exam.passing_score : false

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-8 pb-8"
    >
      {/* Back button */}
      <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
        <button
          onClick={() => navigate("/exams")}
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors group"
        >
          <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
          {t("exams.backToExams")}
        </button>
      </motion.div>

      {examLoading ? (
        <div className="space-y-6">
          <Skeleton className="h-12 w-2/3 rounded-xl" />
          <Skeleton className="h-6 w-1/3 rounded-lg" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <Skeleton className="h-48 rounded-2xl" />
            </div>
            <div className="space-y-4">
              <Skeleton className="h-40 rounded-2xl" />
              <Skeleton className="h-40 rounded-2xl" />
            </div>
          </div>
        </div>
      ) : examError ? (
        <div className="text-center py-20">
          <div className="h-20 w-20 rounded-3xl bg-destructive/10 flex items-center justify-center mx-auto mb-5">
            <AlertTriangle className="h-10 w-10 text-destructive" />
          </div>
          <p className="text-xl font-semibold text-destructive">{t("exams.failedLoad")}</p>
          <p className="text-sm text-muted-foreground mt-1.5">{t("exams.checkId")}</p>
          <Button variant="outline" className="mt-4" onClick={() => navigate("/exams")}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            {t("exams.goBack")}
          </Button>
        </div>
      ) : !exam ? (
        <div className="text-center py-20">
          <p className="text-xl font-semibold text-muted-foreground">{t("exams.notFound")}</p>
          <Button variant="outline" className="mt-4" onClick={() => navigate("/exams")}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            {t("exams.goBack")}
          </Button>
        </div>
      ) : (
        <>
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col sm:flex-row sm:items-start justify-between gap-4"
          >
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-rose-500 to-pink-600 flex items-center justify-center shadow-lg shadow-rose-500/20">
                  <ClipboardList className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{exam.title}</h1>
                  <div className="flex items-center gap-2 mt-1">
                    <BookOpen className="h-4 w-4 text-muted-foreground/60" />
                    <span className="text-sm text-muted-foreground">{exam.lesson}</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="text-xs px-3 py-1.5 rounded-full">
                <Calendar className="h-3.5 w-3.5 mr-1.5" />
                {new Date(exam.date).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </Badge>
            </div>
          </motion.div>

          {/* Score overview */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="grid gap-4 sm:grid-cols-3"
          >
            <Card className="border-0 shadow-md bg-gradient-to-br from-card to-muted/30 rounded-2xl">
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium text-muted-foreground">{t("examResults.maximumScore")}</span>
                  <Target className="h-5 w-5 text-rose-500" />
                </div>
                <p className="text-3xl font-bold text-rose-500">{exam.maximum_score}</p>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-md bg-gradient-to-br from-card to-muted/30 rounded-2xl">
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium text-muted-foreground">{t("examResults.passingScore")}</span>
                  <Award className="h-5 w-5 text-amber-500" />
                </div>
                <p className="text-3xl font-bold text-amber-500">{exam.passing_score}</p>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-md bg-gradient-to-br from-card to-muted/30 rounded-2xl">
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium text-muted-foreground">{t("examResults.studentsTested")}</span>
                  <Users className="h-5 w-5 text-blue-500" />
                </div>
                <p className="text-3xl font-bold text-blue-500">{stats.total}</p>
              </CardContent>
            </Card>
          </motion.div>

          {/* Results stats */}
          {stats.total > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="grid gap-4 sm:grid-cols-4"
            >
              {[
                { label: t("examResults.passed"), value: stats.passed, icon: CheckCircle2, gradient: "from-emerald-500 to-teal-600" },
                { label: t("examResults.failed"), value: stats.failed, icon: XCircle, gradient: "from-red-500 to-rose-600" },
                { label: t("examResults.averageScore"), value: stats.average, icon: TrendingUp, gradient: "from-blue-500 to-cyan-600" },
                { label: t("examResults.passRate"), value: `${stats.passRate}%`, icon: Percent, gradient: "from-violet-500 to-purple-600" },
              ].map((stat) => (
                <Card key={stat.label} className="border-0 shadow-md bg-gradient-to-br from-card to-muted/30 rounded-2xl">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs font-medium text-muted-foreground">{stat.label}</p>
                        <p className="text-2xl font-bold mt-0.5">{stat.value}</p>
                      </div>
                      <div className={`h-10 w-10 rounded-xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center shadow-lg`}>
                        <stat.icon className="h-5 w-5 text-white" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </motion.div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left: Description + Results */}
            <div className="lg:col-span-2 space-y-6">
              {/* Description */}
              {exam.description && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 }}
                >
                  <Card className="border-0 shadow-md rounded-2xl overflow-hidden">
                    <div className="h-1.5 w-full bg-gradient-to-r from-rose-500 to-pink-600" />
                    <CardContent className="p-6">
                      <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
                        <MessageSquare className="h-5 w-5 text-rose-500" />
                        {t("exams.description")}
                      </h2>
                      <p className="text-sm text-muted-foreground/80 leading-relaxed whitespace-pre-wrap">
                        {exam.description}
                      </p>
                    </CardContent>
                  </Card>
                </motion.div>
              )}

              {/* Results list */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <Card className="border-0 shadow-md rounded-2xl overflow-hidden">
                  <div className="h-1.5 w-full bg-gradient-to-r from-emerald-500 to-teal-600" />
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-5">
                      <h2 className="text-lg font-semibold flex items-center gap-2">
                        <ClipboardList className="h-5 w-5 text-emerald-500" />
                        {t("examResults.results")}
                        <Badge variant="secondary" className="ml-2 text-xs">{stats.total}</Badge>
                      </h2>
                      <Button
                        size="sm"
                        onClick={() => setShowCreateDialog(true)}
                        className="bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-700 hover:to-pink-700 text-white"
                      >
                        <Plus className="mr-1.5 h-4 w-4" />
                        {t("examResults.addResult")}
                      </Button>
                    </div>

                    {resultsLoading ? (
                      <div className="space-y-3">
                        {[1, 2, 3].map((i) => (
                          <div key={i} className="flex items-center gap-3 p-4 rounded-xl bg-muted/20">
                            <Skeleton className="h-10 w-10 rounded-full" />
                            <div className="flex-1 space-y-2">
                              <Skeleton className="h-4 w-1/3" />
                              <Skeleton className="h-3 w-1/4" />
                            </div>
                            <Skeleton className="h-8 w-20 rounded-lg" />
                          </div>
                        ))}
                      </div>
                    ) : results.length === 0 ? (
                      <div className="text-center py-10">
                        <div className="h-16 w-16 rounded-2xl bg-muted/30 flex items-center justify-center mx-auto mb-3">
                          <ClipboardList className="h-8 w-8 text-muted-foreground/40" />
                        </div>
                        <p className="text-base font-medium text-muted-foreground">{t("examResults.noResults")}</p>
                        <p className="text-sm text-muted-foreground/60 mt-1">{t("examResults.noResultsDesc")}</p>
                      </div>
                    ) : (
                      <AnimatePresence>
                        <div className="space-y-3">
                          {results.map((result, idx) => {
                            const level = getScoreLevel(result.score, exam.maximum_score)
                            const pct = exam.maximum_score > 0
                              ? Math.round((result.score / exam.maximum_score) * 100)
                              : 0
                            const passed = result.score >= exam.passing_score
                            return (
                              <motion.div
                                key={result.id}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: idx * 0.05 }}
                                className="group flex items-start gap-3 p-4 rounded-xl bg-muted/20 hover:bg-muted/40 transition-all duration-200"
                              >
                                <div className="shrink-0">
                                  <div className="h-10 w-10 rounded-full ring-2 ring-background shadow overflow-hidden">
                                    <Avatar className="h-full w-full">
                                      <AvatarFallback className="bg-transparent">
                                        <div className={`flex h-full w-full items-center justify-center rounded-full bg-gradient-to-br ${getAvatarColor(result.student)} text-white font-bold text-xs`}>
                                          {getInitials(result.student)}
                                        </div>
                                      </AvatarFallback>
                                    </Avatar>
                                  </div>
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center justify-between gap-2">
                                    <p className="font-medium text-sm truncate">{result.student}</p>
                                    <span className="text-xs text-muted-foreground/60 shrink-0">
                                      {new Date(result.created_at).toLocaleDateString()}
                                    </span>
                                  </div>

                                  {/* Score bar */}
                                  <div className="mt-2 flex items-center gap-3">
                                    <div className="flex-1">
                                      <div className="h-2.5 rounded-full bg-muted overflow-hidden">
                                        <motion.div
                                          initial={{ width: 0 }}
                                          animate={{ width: `${pct}%` }}
                                          transition={{ duration: 1, delay: idx * 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
                                          className={`h-full rounded-full ${level.bar}`}
                                        />
                                      </div>
                                    </div>
                                    <div className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg border ${level.bg} shrink-0`}>
                                      <span className={`text-sm font-bold ${level.color}`}>{result.score}</span>
                                      <span className="text-[11px] text-muted-foreground/60">/ {exam.maximum_score}</span>
                                    </div>
                                    <Badge
                                      variant={passed ? "success" : "destructive"}
                                      className="text-[11px] px-2 py-0.5 shrink-0"
                                    >
                                      {passed ? t("examResults.pass") : t("examResults.fail")}
                                    </Badge>
                                  </div>

                                  {result.comment && (
                                    <p className="text-xs text-muted-foreground/70 mt-1.5 line-clamp-1 italic">
                                      "{result.comment}"
                                    </p>
                                  )}
                                </div>
                                <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                                  <button
                                    onClick={() => openEditResult(result)}
                                    className="h-8 w-8 rounded-lg hover:bg-rose-500/10 text-muted-foreground hover:text-rose-500 transition-all flex items-center justify-center"
                                    title={t("examResults.editResult")}
                                  >
                                    <Edit className="h-4 w-4" />
                                  </button>
                                  <button
                                    onClick={() => openDeleteResult(result)}
                                    className="h-8 w-8 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-all flex items-center justify-center"
                                    title={t("examResults.deleteResult")}
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </button>
                                </div>
                              </motion.div>
                            )
                          })}
                        </div>
                      </AnimatePresence>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            </div>

            {/* Right sidebar */}
            <div className="space-y-6">
              {/* Score distribution */}
              {stats.total > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 }}
                >
                  <Card className="border-0 shadow-md rounded-2xl overflow-hidden">
                    <div className="h-1.5 w-full bg-gradient-to-r from-violet-500 to-purple-600" />
                    <CardContent className="p-5 space-y-4">
                      <h3 className="font-semibold text-sm flex items-center gap-2">
                        <TrendingUp className="h-4 w-4 text-violet-500" />
                        {t("examResults.scoreDistribution")}
                      </h3>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">{t("examResults.highest")}</span>
                          <span className="font-bold text-emerald-500">{stats.maxScore}</span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">{t("examResults.lowest")}</span>
                          <span className="font-bold text-red-500">{stats.minScore}</span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">{t("examResults.averageScore")}</span>
                          <span className="font-bold text-blue-500">{stats.average}</span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">{t("examResults.passRate")}</span>
                          <span className={`font-bold ${stats.passRate >= 80 ? "text-emerald-500" : stats.passRate >= 60 ? "text-blue-500" : stats.passRate >= 40 ? "text-amber-500" : "text-red-500"}`}>
                            {stats.passRate}%
                          </span>
                        </div>
                      </div>
                      <div className="border-t pt-3">
                        <div className="flex items-center justify-between text-sm mb-2">
                          <span className="text-muted-foreground">{t("examResults.passingThreshold")}</span>
                          <span className="font-medium">{exam.passing_score} {t("examResults.points")}</span>
                        </div>
                        <div className="h-2 rounded-full bg-muted overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${(exam.passing_score / exam.maximum_score) * 100}%` }}
                            transition={{ duration: 1, ease: [0.25, 0.46, 0.45, 0.94] }}
                            className="h-full rounded-full bg-amber-500"
                          />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )}

              {/* Exam info */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <Card className="border-0 shadow-md rounded-2xl">
                  <CardContent className="p-5 space-y-3">
                    <h3 className="font-semibold text-sm flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-rose-500" />
                      {t("examResults.examInfo")}
                    </h3>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">{t("examResults.date")}</span>
                      <span className="text-sm font-medium">
                        {new Date(exam.date).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">{t("examResults.maxScore")}</span>
                      <span className="text-sm font-medium">{exam.maximum_score}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">{t("examResults.passingScore")}</span>
                      <span className="text-sm font-medium">{exam.passing_score}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">{t("examResults.created")}</span>
                      <span className="text-sm font-medium">
                        {new Date(exam.created_at).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          </div>
        </>
      )}

      {/* === Create Result Dialog === */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-center gap-3 mb-1">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/20">
                <Plus className="h-5 w-5 text-white" />
              </div>
              <div>
                <DialogTitle className="text-xl">{t("examResults.addResult")}</DialogTitle>
                <DialogDescription>{t("examResults.recordResult")}</DialogDescription>
              </div>
            </div>
          </DialogHeader>
          <form onSubmit={createForm.handleSubmit(handleCreate)} className="space-y-4">
            <input type="hidden" {...createForm.register("exam")} />

            <div className="space-y-2">
              <label className="text-sm font-medium">{t("examResults.studentRequired")}</label>
              <select
                className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/30 transition-all"
                {...createForm.register("student")}
              >
                <option value="">{t("examResults.selectStudent")}</option>
                {students.map((s: Student) => (
                  <option key={s.id} value={s.id}>{s.first_name} {s.last_name}</option>
                ))}
              </select>
              {createForm.formState.errors.student && (
                <p className="text-sm text-destructive">{createForm.formState.errors.student.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">
                {t("examResults.scoreRequired")} <span className="text-muted-foreground/60">({t("examResults.max")} {exam?.maximum_score || 100})</span>
              </label>
              <Input
                type="number"
                placeholder="0"
                min={0}
                max={exam?.maximum_score || 100}
                error={createForm.formState.errors.score?.message}
                {...createForm.register("score")}
              />
            </div>

            {/* Live score preview */}
            {watchScoreCreate && !isNaN(Number(watchScoreCreate)) && exam && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="rounded-xl bg-muted/30 p-4 border space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">{t("examResults.score")}</span>
                  <span className={`text-lg font-bold ${getScoreLevel(Number(watchScoreCreate), exam.maximum_score).color}`}>
                    {watchScoreCreate} / {exam.maximum_score}
                  </span>
                </div>
                <div className="h-3 rounded-full bg-muted overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${scorePctCreate}%` }}
                    transition={{ duration: 0.5 }}
                    className={`h-full rounded-full ${getScoreLevel(Number(watchScoreCreate), exam.maximum_score).bar}`}
                  />
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{t("examResults.percentage")}</span>
                  <span className="font-semibold">{Math.round(scorePctCreate)}%</span>
                </div>
                <Badge
                  variant={isPassingCreate ? "success" : "destructive"}
                  className="w-full justify-center py-1.5 text-sm"
                >
                  {isPassingCreate ? `✓ ${t("examResults.pass")}` : `✗ ${t("examResults.fail")}`}
                </Badge>
              </motion.div>
            )}

            <div className="space-y-2">
              <label className="text-sm font-medium">{t("examResults.comment")}</label>
              <textarea
                className="flex w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/30 min-h-[70px] transition-all resize-none"
                placeholder={t("examResults.optionalComment")}
                {...createForm.register("comment")}
              />
            </div>

            <DialogFooter className="gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setShowCreateDialog(false)}>{t("examResults.cancel")}</Button>
              <Button
                type="submit"
                disabled={createResult.isPending}
                className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white min-w-[140px]"
              >
                {createResult.isPending ? (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" />{t("examResults.recording")}</>
                ) : (
                  t("examResults.recordResult")
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* === Edit Result Dialog === */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-center gap-3 mb-1">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-amber-500 to-yellow-600 flex items-center justify-center shadow-lg shadow-amber-500/20">
                <Edit className="h-5 w-5 text-white" />
              </div>
              <div>
                <DialogTitle className="text-xl">{t("examResults.editResult")}</DialogTitle>
                <DialogDescription>{t("examResults.updateScore")}</DialogDescription>
              </div>
            </div>
          </DialogHeader>
          <form onSubmit={editForm.handleSubmit(handleEditResult)} className="space-y-4">
            <input type="hidden" {...editForm.register("exam")} />

            <div className="space-y-2">
              <label className="text-sm font-medium">{t("examResults.studentRequired")}</label>
              <select
                className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/30 transition-all"
                {...editForm.register("student")}
              >
                <option value="">{t("examResults.selectStudent")}</option>
                {students.map((s: Student) => (
                  <option key={s.id} value={s.id}>{s.first_name} {s.last_name}</option>
                ))}
              </select>
              {editForm.formState.errors.student && (
                <p className="text-sm text-destructive">{editForm.formState.errors.student.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">
                {t("examResults.scoreRequired")} <span className="text-muted-foreground/60">({t("examResults.max")} {exam?.maximum_score || 100})</span>
              </label>
              <Input
                type="number"
                placeholder="0"
                min={0}
                max={exam?.maximum_score || 100}
                error={editForm.formState.errors.score?.message}
                {...editForm.register("score")}
              />
            </div>

            {/* Live score preview */}
            {watchScoreEdit && !isNaN(Number(watchScoreEdit)) && exam && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="rounded-xl bg-muted/30 p-4 border space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">{t("examResults.score")}</span>
                  <span className={`text-lg font-bold ${getScoreLevel(Number(watchScoreEdit), exam.maximum_score).color}`}>
                    {watchScoreEdit} / {exam.maximum_score}
                  </span>
                </div>
                <div className="h-3 rounded-full bg-muted overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${scorePctEdit}%` }}
                    transition={{ duration: 0.5 }}
                    className={`h-full rounded-full ${getScoreLevel(Number(watchScoreEdit), exam.maximum_score).bar}`}
                  />
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{t("examResults.percentage")}</span>
                  <span className="font-semibold">{Math.round(scorePctEdit)}%</span>
                </div>
                <Badge
                  variant={isPassingEdit ? "success" : "destructive"}
                  className="w-full justify-center py-1.5 text-sm"
                >
                  {isPassingEdit ? `✓ ${t("examResults.pass")}` : `✗ ${t("examResults.fail")}`}
                </Badge>
              </motion.div>
            )}

            <div className="space-y-2">
              <label className="text-sm font-medium">{t("examResults.comment")}</label>
              <textarea
                className="flex w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/30 min-h-[70px] transition-all resize-none"
                placeholder={t("examResults.optionalComment")}
                {...editForm.register("comment")}
              />
            </div>

            <DialogFooter className="gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setShowEditDialog(false)}>{t("examResults.cancel")}</Button>
              <Button
                type="submit"
                disabled={updateResult.isPending}
                className="bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-700 hover:to-yellow-700 text-white min-w-[140px]"
              >
                {updateResult.isPending ? (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" />{t("examResults.saving")}</>
                ) : (
                  t("examResults.saveChanges")
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* === Delete Result Dialog === */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <div className="flex items-center gap-3 mb-1">
              <div className="h-12 w-12 rounded-2xl bg-destructive/10 flex items-center justify-center">
                <AlertTriangle className="h-6 w-6 text-destructive" />
              </div>
              <div>
                <DialogTitle className="text-lg">{t("examResults.deleteResult")}</DialogTitle>
                <DialogDescription>
                  {t("examResults.deleteConfirm")}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
          {selectedResult && exam && (
            <div className="flex items-center gap-3 bg-muted/30 rounded-xl p-3.5">
              <div className="h-10 w-10 rounded-full overflow-hidden shrink-0">
                <Avatar className="h-full w-full">
                  <AvatarFallback className="bg-transparent">
                    <div className={`flex h-full w-full items-center justify-center rounded-full bg-gradient-to-br ${getAvatarColor(selectedResult.student)} text-white font-bold text-sm`}>
                      {getInitials(selectedResult.student)}
                    </div>
                  </AvatarFallback>
                </Avatar>
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-medium text-sm truncate">{selectedResult.student}</p>
                <p className="text-xs text-muted-foreground truncate">{t("examResults.score")}: {selectedResult.score}/{exam.maximum_score}</p>
              </div>
              <div className={`px-2.5 py-1 rounded-lg border ${
                selectedResult.score >= exam.passing_score
                  ? "bg-emerald-500/10 border-emerald-500/20"
                  : "bg-red-500/10 border-red-500/20"
              }`}>
                <span className={`text-sm font-bold ${
                  selectedResult.score >= exam.passing_score ? "text-emerald-500" : "text-red-500"
                }`}>
                  {selectedResult.score}
                </span>
              </div>
            </div>
          )}
          <p className="text-sm text-muted-foreground bg-destructive/5 rounded-xl p-3.5 border border-destructive/10">
            {t("examResults.deleteWarning")}
          </p>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>{t("examResults.cancel")}</Button>
            <Button variant="destructive" onClick={handleDeleteResult} disabled={deleteResult.isPending}>
              {deleteResult.isPending ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" />{t("examResults.deleting")}</>
              ) : (
                t("examResults.deleteResult")
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  )
}
