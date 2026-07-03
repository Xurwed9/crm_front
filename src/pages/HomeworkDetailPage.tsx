import { useState, useMemo, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useParams, useNavigate } from "react-router-dom"
import { useTranslation } from "react-i18next"
import {
  ArrowLeft,
  Loader2,
  Clock,
  Calendar,
  BookOpen,
  Paperclip,
  MessageSquare,
  Star,
  User,
  AlertTriangle,
  CheckCircle2,
  Timer,
  Award,
  GraduationCap,
  Edit3,
  Trash2,
  Send,
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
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
  useHomeworkDetailQuery,
  useSubmissions,
  useGradeSubmission,
  useDeleteSubmission,
} from "@/hooks/useHomework"
import type { Submission } from "@/types/homework"

const GRADE_LABEL_KEYS: Record<number, string> = {
  5: "homework.gradeExcellent",
  4: "homework.gradeGood",
  3: "homework.gradeAverage",
  2: "homework.gradeWeak",
  1: "homework.gradePoor",
}

const GRADE_COLORS: Record<number, string> = {
  5: "text-emerald-500",
  4: "text-blue-500",
  3: "text-amber-500",
  2: "text-orange-500",
  1: "text-red-500",
}

const GRADE_BG: Record<number, string> = {
  5: "bg-emerald-500/10 border-emerald-500/20",
  4: "bg-blue-500/10 border-blue-500/20",
  3: "bg-amber-500/10 border-amber-500/20",
  2: "bg-orange-500/10 border-orange-500/20",
  1: "bg-red-500/10 border-red-500/20",
}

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

function StarDisplay({ grade, size = "md" }: { grade: number; size?: "sm" | "md" | "lg" }) {
  const starSize = size === "sm" ? "h-3.5 w-3.5" : size === "lg" ? "h-6 w-6" : "h-5 w-5"
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          className={`${starSize} transition-all duration-200 ${
            star <= grade
              ? "text-amber-400 drop-shadow-[0_0_4px_rgba(251,191,36,0.4)]"
              : "text-gray-300 dark:text-gray-600"
          }`}
        >
          ★
        </span>
      ))}
    </div>
  )
}

interface StarSelectorProps {
  value: number
  onChange: (grade: number) => void
}

function StarSelector({ value, onChange }: StarSelectorProps) {
  const [hovered, setHovered] = useState(0)

  return (
    <div className="flex items-center gap-1.5">
      {[1, 2, 3, 4, 5].map((star) => {
        const active = star <= (hovered || value)
        return (
          <button
            key={star}
            type="button"
            onMouseEnter={() => setHovered(star)}
            onMouseLeave={() => setHovered(0)}
            onClick={() => onChange(star)}
            className={`relative p-1 transition-all duration-200 cursor-pointer ${
              active ? "scale-110" : "scale-100"
            } hover:scale-125`}
          >
            <motion.span
              whileTap={{ scale: 0.8 }}
              className={`block text-3xl transition-all duration-200 ${
                active
                  ? "text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.5)]"
                  : "text-gray-300 dark:text-gray-600 hover:text-amber-300/50"
              }`}
            >
              ★
            </motion.span>
          </button>
        )
      })}
    </div>
  )
}

function CountdownTimer({ deadline }: { deadline: string }) {
  const { t } = useTranslation()
  const [timeLeft, setTimeLeft] = useState("")

  useEffect(() => {
    function update() {
      const now = new Date()
      const due = new Date(deadline)
      const diffMs = due.getTime() - now.getTime()

      if (diffMs <= 0) {
        setTimeLeft(t("homework.overdue"))
        return
      }

      const days = Math.floor(diffMs / (1000 * 60 * 60 * 24))
      const hours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
      const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60))

      if (days > 0) setTimeLeft(`${days}d ${hours}h ${minutes}m`)
      else if (hours > 0) setTimeLeft(`${hours}h ${minutes}m`)
      else setTimeLeft(`${minutes}m`)
    }

    update()
    const interval = setInterval(update, 60000)
    return () => clearInterval(interval)
  }, [deadline, t])

  const isOverdue = new Date(deadline).getTime() <= new Date().getTime()

  return (
    <div className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium text-sm ${
      isOverdue
        ? "bg-red-500/10 text-red-500"
        : "bg-emerald-500/10 text-emerald-500"
    }`}>
      <Timer className="h-4 w-4" />
      <span>{timeLeft}</span>
    </div>
  )
}

export function HomeworkDetailPage() {
  const { t } = useTranslation()
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const homeworkId = Number(id)

  const { data: homework, isLoading: homeworkLoading, isError: homeworkError } = useHomeworkDetailQuery(homeworkId)
  const { data: submissionsData, isLoading: submissionsLoading } = useSubmissions({})
  const gradeSubmission = useGradeSubmission()
  const deleteSubmission = useDeleteSubmission()

  const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null)
  const [showGradeDialog, setShowGradeDialog] = useState(false)
  const [gradeValue, setGradeValue] = useState(0)
  const [feedback, setFeedback] = useState("")
  const [showDeleteSubDialog, setShowDeleteSubDialog] = useState(false)

  const submissions = useMemo(() => {
    if (!submissionsData?.results || !homework) return []
    return submissionsData.results.filter(
      (s) => s.homework === homework.title || s.homework === String(homework.id),
    )
  }, [submissionsData, homework])

  const stats = useMemo(() => {
    const total = submissions.length
    const graded = submissions.filter((s) => s.grade != null && s.grade > 0).length
    const avg = graded > 0
      ? submissions.filter((s) => s.grade != null).reduce((a, s) => a + (s.grade || 0), 0) / graded
      : 0
    return { total, graded, pending: total - graded, average: Math.round(avg * 10) / 10 }
  }, [submissions])

  const openGradeDialog = (submission: Submission) => {
    setSelectedSubmission(submission)
    setGradeValue(submission.grade || 0)
    setFeedback(submission.feedback || "")
    setShowGradeDialog(true)
  }

  const handleGrade = () => {
    if (!selectedSubmission || gradeValue === 0) return
    gradeSubmission.mutate(
      { id: selectedSubmission.id, data: { grade: gradeValue, feedback } },
      { onSuccess: () => { setShowGradeDialog(false); setSelectedSubmission(null) } },
    )
  }

  const openDeleteSub = (submission: Submission) => {
    setSelectedSubmission(submission)
    setShowDeleteSubDialog(true)
  }

  const handleDeleteSub = () => {
    if (!selectedSubmission) return
    deleteSubmission.mutate(selectedSubmission.id, {
      onSuccess: () => { setShowDeleteSubDialog(false); setSelectedSubmission(null) },
    })
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-8 pb-8"
    >
      {/* Back button */}
      <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
        <button
          onClick={() => navigate("/homework")}
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors group"
        >
          <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
          {t("homework.backToHomework")}
        </button>
      </motion.div>

      {homeworkLoading ? (
        <div className="space-y-6">
          <Skeleton className="h-12 w-2/3 rounded-xl" />
          <Skeleton className="h-6 w-1/3 rounded-lg" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <Skeleton className="h-48 rounded-2xl" />
            </div>
            <div className="space-y-4">
              <Skeleton className="h-32 rounded-2xl" />
              <Skeleton className="h-32 rounded-2xl" />
            </div>
          </div>
        </div>
      ) : homeworkError ? (
        <div className="text-center py-20">
          <div className="h-20 w-20 rounded-3xl bg-destructive/10 flex items-center justify-center mx-auto mb-5">
            <AlertTriangle className="h-10 w-10 text-destructive" />
          </div>
          <p className="text-xl font-semibold text-destructive">{t("homework.failedLoad")}</p>
          <p className="text-sm text-muted-foreground mt-1.5">{t("homework.checkId")}</p>
          <Button variant="outline" className="mt-4" onClick={() => navigate("/homework")}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            {t("homework.goBack")}
          </Button>
        </div>
      ) : !homework ? (
        <div className="text-center py-20">
          <p className="text-xl font-semibold text-muted-foreground">{t("homework.notFound")}</p>
          <Button variant="outline" className="mt-4" onClick={() => navigate("/homework")}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            {t("homework.goBack")}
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
                <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-700 flex items-center justify-center shadow-lg shadow-violet-500/20">
                  <GraduationCap className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{homework.title}</h1>
                  <div className="flex items-center gap-2 mt-1">
                    <BookOpen className="h-4 w-4 text-muted-foreground/60" />
                    <span className="text-sm text-muted-foreground">{homework.lesson}</span>
                  </div>
                </div>
              </div>
            </div>
            <CountdownTimer deadline={homework.deadline} />
          </motion.div>

          {/* Stats cards */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="grid gap-4 sm:grid-cols-4"
          >
            {[
              { label: t("homework.submissions"), value: stats.total, icon: Send, gradient: "from-violet-500 to-purple-600" },
              { label: t("homework.graded"), value: stats.graded, icon: CheckCircle2, gradient: "from-emerald-500 to-teal-600" },
              { label: t("homework.pending"), value: stats.pending, icon: Timer, gradient: "from-amber-500 to-yellow-600" },
              { label: t("homework.averageGrade"), value: stats.average, icon: Award, gradient: "from-blue-500 to-cyan-600" },
            ].map((stat) => (
              <Card key={stat.label} className="border-0 shadow-md bg-gradient-to-br from-card to-muted/30">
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

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left: Description + Attachment */}
            <div className="lg:col-span-2 space-y-6">
              {/* Description */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
              >
                <Card className="border-0 shadow-md rounded-2xl overflow-hidden">
                  <div className="h-1.5 w-full bg-gradient-to-r from-violet-500 to-purple-600" />
                  <CardContent className="p-6">
                    <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
                      <MessageSquare className="h-5 w-5 text-violet-500" />
                      {t("homework.description")}
                    </h2>
                    <p className="text-sm text-muted-foreground/80 leading-relaxed whitespace-pre-wrap">
                      {homework.description || t("homework.noDescription")}
                    </p>

                    {homework.attachment && (
                      <>
                        <div className="border-t my-5" />
                        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                          <Paperclip className="h-4 w-4 text-violet-500" />
                          {t("homework.attachment")}
                        </h3>
                        <a
                          href={homework.attachment}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-500/5 border border-violet-500/20 text-sm font-medium text-violet-600 hover:bg-violet-500/10 transition-all duration-200"
                        >
                          <Paperclip className="h-4 w-4" />
                          {t("homework.viewAttachment")}
                        </a>
                      </>
                    )}
                  </CardContent>
                </Card>
              </motion.div>

              {/* Submissions */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <Card className="border-0 shadow-md rounded-2xl overflow-hidden">
                  <div className="h-1.5 w-full bg-gradient-to-r from-emerald-500 to-teal-600" />
                  <CardContent className="p-6">
                    <h2 className="text-lg font-semibold mb-5 flex items-center gap-2">
                      <Send className="h-5 w-5 text-emerald-500" />
                      {t("homework.submissions")}
                      <Badge variant="secondary" className="ml-2 text-xs">{stats.total}</Badge>
                    </h2>

                    {submissionsLoading ? (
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
                    ) : submissions.length === 0 ? (
                      <div className="text-center py-10">
                        <div className="h-16 w-16 rounded-2xl bg-muted/30 flex items-center justify-center mx-auto mb-3">
                          <Send className="h-8 w-8 text-muted-foreground/40" />
                        </div>
                        <p className="text-base font-medium text-muted-foreground">{t("homework.noSubmissions")}</p>
                        <p className="text-sm text-muted-foreground/60 mt-1">{t("homework.noSubmissionsDesc")}</p>
                      </div>
                    ) : (
                      <AnimatePresence>
                        <div className="space-y-3">
                          {submissions.map((submission, idx) => (
                            <motion.div
                              key={submission.id}
                              initial={{ opacity: 0, x: -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: idx * 0.05 }}
                              className="group flex items-start gap-3 p-4 rounded-xl bg-muted/20 hover:bg-muted/40 transition-all duration-200"
                            >
                              <div className="shrink-0">
                                <div className="h-10 w-10 rounded-full ring-2 ring-background shadow overflow-hidden">
                                  <Avatar className="h-full w-full">
                                    <AvatarFallback className="bg-transparent">
                                      <div className={`flex h-full w-full items-center justify-center rounded-full bg-gradient-to-br ${getAvatarColor(submission.student)} text-white font-bold text-xs`}>
                                        {getInitials(submission.student)}
                                      </div>
                                    </AvatarFallback>
                                  </Avatar>
                                </div>
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between gap-2">
                                  <p className="font-medium text-sm truncate">{submission.student}</p>
                                  <span className="text-xs text-muted-foreground/60 shrink-0">
                                    {new Date(submission.submitted_at).toLocaleDateString()}
                                  </span>
                                </div>
                                <div className="flex items-center gap-2 mt-1">
                                  {submission.grade && submission.grade > 0 ? (
                                    <div className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg border ${GRADE_BG[submission.grade]}`}>
                                      <Star className={`h-3 w-3 ${GRADE_COLORS[submission.grade]}`} />
                                      <span className={`text-xs font-semibold ${GRADE_COLORS[submission.grade]}`}>
                                        {submission.grade}/5
                                      </span>
                                    </div>
                                  ) : (
                                    <Badge variant="secondary" className="text-xs">{t("homework.notGraded")}</Badge>
                                  )}
                                  {submission.submitted_at && (
                                    <span className="text-[11px] text-muted-foreground/50">
                                      {new Date(submission.submitted_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                                    </span>
                                  )}
                                </div>
                                {submission.feedback && (
                                  <p className="text-xs text-muted-foreground/70 mt-1.5 line-clamp-1 italic">
                                    "{submission.feedback}"
                                  </p>
                                )}
                              </div>
                              <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                                <button
                                  onClick={() => openGradeDialog(submission)}
                                  className="h-8 w-8 rounded-lg hover:bg-amber-500/10 text-muted-foreground hover:text-amber-500 transition-all flex items-center justify-center"
                                  title={submission.grade ? t("homework.regrade") : t("homework.grade")}
                                >
                                  <Edit3 className="h-4 w-4" />
                                </button>
                                <button
                                  onClick={() => openDeleteSub(submission)}
                                  className="h-8 w-8 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-all flex items-center justify-center"
                                  title={t("homework.deleteSubmission")}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      </AnimatePresence>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            </div>

            {/* Right sidebar */}
            <div className="space-y-6">
              {/* Deadline card */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
              >
                <Card className="border-0 shadow-md rounded-2xl overflow-hidden">
                  <div className="h-1.5 w-full bg-gradient-to-r from-amber-500 to-orange-600" />
                  <CardContent className="p-5 space-y-4">
                    <h3 className="font-semibold text-sm flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-amber-500" />
                      {t("homework.deadline")}
                    </h3>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">{t("homework.dueDate")}</span>
                      <span className="text-sm font-medium">
                        {new Date(homework.deadline).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">{t("homework.time")}</span>
                      <span className="text-sm font-medium">
                        {new Date(homework.deadline).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </span>
                    </div>
                    <div className="border-t pt-3">
                      <CountdownTimer deadline={homework.deadline} />
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Progress card */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <Card className="border-0 shadow-md rounded-2xl overflow-hidden">
                  <div className="h-1.5 w-full bg-gradient-to-r from-blue-500 to-cyan-600" />
                  <CardContent className="p-5 space-y-4">
                    <h3 className="font-semibold text-sm flex items-center gap-2">
                      <Award className="h-4 w-4 text-blue-500" />
                      {t("homework.progress")}
                    </h3>
                    <div>
                      <div className="flex items-center justify-between text-sm mb-2">
                        <span className="text-muted-foreground">{t("homework.graded")}</span>
                        <span className="font-medium">{stats.graded}/{stats.total}</span>
                      </div>
                      <div className="h-2.5 rounded-full bg-muted overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: stats.total > 0 ? `${(stats.graded / stats.total) * 100}%` : "0%" }}
                          transition={{ duration: 1, ease: [0.25, 0.46, 0.45, 0.94] }}
                          className={`h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-500`}
                        />
                      </div>
                    </div>
                    {stats.average > 0 && (
                      <div className="border-t pt-3">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">{t("homework.averageScore")}</span>
                          <span className="text-lg font-bold text-emerald-500">{stats.average}</span>
                        </div>
                        <div className="mt-2">
                          <StarDisplay grade={Math.round(stats.average)} size="sm" />
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>

              {/* Created date */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
              >
                <Card className="border-0 shadow-md rounded-2xl">
                  <CardContent className="p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">{t("homework.created")}</span>
                      <span className="text-sm font-medium">
                        {new Date(homework.created_at).toLocaleDateString("en-US", {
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

      {/* === Grade Dialog === */}
      <Dialog open={showGradeDialog} onOpenChange={setShowGradeDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <div className="flex items-center gap-3 mb-1">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-amber-500 to-yellow-600 flex items-center justify-center shadow-lg shadow-amber-500/20">
                <Star className="h-5 w-5 text-white" />
              </div>
              <div>
                <DialogTitle className="text-xl">
                  {selectedSubmission?.grade ? t("homework.regradeSubmission") : t("homework.gradeSubmission")}
                </DialogTitle>
                <DialogDescription>
                  {selectedSubmission?.student}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          {selectedSubmission && (
            <div className="space-y-5">
              {selectedSubmission.answer && (
                <div className="rounded-xl bg-muted/30 p-4 border">
                  <p className="text-xs font-medium text-muted-foreground mb-2">{t("homework.studentAnswer")}</p>
                  <p className="text-sm text-muted-foreground/80 leading-relaxed">{selectedSubmission.answer}</p>
                </div>
              )}

              <div className="space-y-3">
                <label className="text-sm font-medium block">{t("homework.grade")}</label>
                <div className="bg-muted/30 rounded-xl p-4 border flex justify-center">
                  <StarSelector value={gradeValue} onChange={setGradeValue} />
                </div>
                {gradeValue > 0 && (
                  <motion.p
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`text-sm font-semibold text-center ${GRADE_COLORS[gradeValue]}`}
                  >
                    {t(GRADE_LABEL_KEYS[gradeValue])} — {gradeValue}/5
                  </motion.p>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">{t("homework.feedback")}</label>
                <textarea
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder={t("homework.feedbackPlaceholder")}
                  className="flex w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/30 min-h-[80px] transition-all resize-none"
                />
              </div>

              <DialogFooter className="gap-2">
                <Button variant="outline" onClick={() => setShowGradeDialog(false)}>{t("homework.cancel")}</Button>
                <Button
                  onClick={handleGrade}
                  disabled={gradeValue === 0 || gradeSubmission.isPending}
                  className="bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-600 hover:to-yellow-700 text-white min-w-[140px]"
                >
                  {gradeSubmission.isPending ? (
                    <><Loader2 className="mr-2 h-4 w-4 animate-spin" />{t("homework.saving")}</>
                  ) : (
                    <><Star className="mr-2 h-4 w-4" />{t("homework.saveGrade")}</>
                  )}
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* === Delete Submission Dialog === */}
      <Dialog open={showDeleteSubDialog} onOpenChange={setShowDeleteSubDialog}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <div className="flex items-center gap-3 mb-1">
              <div className="h-12 w-12 rounded-2xl bg-destructive/10 flex items-center justify-center">
                <AlertTriangle className="h-6 w-6 text-destructive" />
              </div>
              <div>
                <DialogTitle className="text-lg">{t("homework.deleteSubmission")}</DialogTitle>
                <DialogDescription>
                  {t("homework.deleteSubConfirm")}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
          {selectedSubmission && (
            <div className="flex items-center gap-3 bg-muted/30 rounded-xl p-3.5">
              <div className="h-10 w-10 rounded-full overflow-hidden shrink-0">
                <Avatar className="h-full w-full">
                  <AvatarFallback className="bg-transparent">
                    <div className={`flex h-full w-full items-center justify-center rounded-full bg-gradient-to-br ${getAvatarColor(selectedSubmission.student)} text-white font-bold text-sm`}>
                      {getInitials(selectedSubmission.student)}
                    </div>
                  </AvatarFallback>
                </Avatar>
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-medium text-sm truncate">{selectedSubmission.student}</p>
                <p className="text-xs text-muted-foreground truncate">
                  {t("homework.submitted")} {new Date(selectedSubmission.submitted_at).toLocaleDateString()}
                </p>
              </div>
            </div>
          )}
          <p className="text-sm text-muted-foreground bg-destructive/5 rounded-xl p-3.5 border border-destructive/10">
            {t("homework.deleteSubWarning")}
          </p>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowDeleteSubDialog(false)}>{t("homework.cancel")}</Button>
            <Button variant="destructive" onClick={handleDeleteSub} disabled={deleteSubmission.isPending}>
              {deleteSubmission.isPending ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" />{t("homework.deleting")}</>
              ) : (
                t("homework.deleteSubmission")
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  )
}
