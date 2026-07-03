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
  Star,
  GraduationCap,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  X,
  BookOpen,
  User,
  Award,
  TrendingUp,
  TrendingDown,
  Calendar,
  MessageSquare,
  FileSpreadsheet,
  Filter,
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
import { useGrades, useCreateGrade, useUpdateGrade, useDeleteGrade } from "@/hooks/useGrades"
import { useLessons } from "@/hooks/useLessons"
import { useStudents } from "@/hooks/useStudents"
import { ITEMS_PER_PAGE } from "@/utils/constants"
import type { Grade, GradeCreate, GradeUpdate } from "@/types/grade"
import type { Lesson } from "@/types/lesson"
import type { Student } from "@/types/user"

const gradeSchema = z.object({
  lesson: z.string().min(1, "Lesson is required"),
  student: z.string().min(1, "Student is required"),
  teacher: z.string().min(1, "Teacher is required"),
  grade: z.number().min(1, "Grade is required").max(5, "Grade must be 1-5"),
  comment: z.string().optional().or(z.literal("")),
})

type GradeForm = z.infer<typeof gradeSchema>

const GRADE_LABELS: Record<number, string> = {
  5: "Excellent",
  4: "Good",
  3: "Average",
  2: "Weak",
  1: "Poor",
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

const GRADE_STARS: Record<number, string> = {
  5: "★★★★★",
  4: "★★★★☆",
  3: "★★★☆☆",
  2: "★★☆☆☆",
  1: "★☆☆☆☆",
}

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

interface StarDisplayProps {
  grade: number
  size?: "sm" | "md" | "lg"
  animated?: boolean
}

function StarDisplay({ grade, size = "md", animated = false }: StarDisplayProps) {
  const sizeClass = size === "sm" ? "text-sm" : size === "lg" ? "text-2xl" : "text-lg"
  const starSize = size === "sm" ? "h-3.5 w-3.5" : size === "lg" ? "h-6 w-6" : "h-5 w-5"

  return (
    <div className={`flex items-center gap-0.5 ${sizeClass}`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <motion.span
          key={star}
          initial={animated ? { opacity: 0, scale: 0, rotate: -180 } : undefined}
          animate={
            animated
              ? {
                  opacity: 1,
                  scale: 1,
                  rotate: 0,
                  transition: { delay: star * 0.1, duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] },
                }
              : undefined
          }
          className={`${starSize} transition-all duration-200 ${
            star <= grade ? "text-amber-400 drop-shadow-[0_0_4px_rgba(251,191,36,0.4)]" : "text-gray-300 dark:text-gray-600"
          }`}
        >
          ★
        </motion.span>
      ))}
    </div>
  )
}

interface StarSelectorProps {
  value: number
  onChange: (grade: number) => void
  disabled?: boolean
}

function StarSelector({ value, onChange, disabled }: StarSelectorProps) {
  const [hovered, setHovered] = useState(0)

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-1.5">
        {[1, 2, 3, 4, 5].map((star) => {
          const active = star <= (hovered || value)
          return (
            <button
              key={star}
              type="button"
              disabled={disabled}
              onMouseEnter={() => !disabled && setHovered(star)}
              onMouseLeave={() => setHovered(0)}
              onClick={() => onChange(star)}
              className={`relative p-1 transition-all duration-200 ${
                disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"
              } ${active ? "scale-110" : "scale-100"} hover:scale-125`}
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
      {value > 0 && (
        <motion.p
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className={`text-sm font-semibold ${GRADE_COLORS[value]}`}
        >
          {GRADE_LABELS[value]} — {value}/5
        </motion.p>
      )}
    </div>
  )
}

export function GradesPage() {
  const { t } = useTranslation()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [searchInput, setSearchInput] = useState("")
  const [gradeFilter, setGradeFilter] = useState<number>(0)
  const [teacherFilter, setTeacherFilter] = useState("")
  const [lessonFilter, setLessonFilter] = useState("")
  const [selected, setSelected] = useState<Grade | null>(null)
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [showDetailDialog, setShowDetailDialog] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [showFilters, setShowFilters] = useState(false)

  const { data, isLoading, isError } = useGrades({ page, search })
  const { data: lessonsData } = useLessons({})
  const { data: studentsData } = useStudents({})
  const createGrade = useCreateGrade()
  const updateGrade = useUpdateGrade()
  const deleteGrade = useDeleteGrade()

  const grades = useMemo(() => {
    if (!data?.results) return []
    return data.results.filter((g) => {
      const q = search.toLowerCase()
      const matchesSearch =
        !q ||
        g.student?.toLowerCase().includes(q) ||
        g.lesson?.toLowerCase().includes(q) ||
        g.teacher?.toLowerCase().includes(q) ||
        g.comment?.toLowerCase().includes(q)

      const matchesGrade = gradeFilter === 0 || g.grade === gradeFilter
      const matchesTeacher = !teacherFilter || g.teacher?.toLowerCase().includes(teacherFilter.toLowerCase())
      const matchesLesson = !lessonFilter || g.lesson?.toLowerCase().includes(lessonFilter.toLowerCase())

      return matchesSearch && matchesGrade && matchesTeacher && matchesLesson
    })
  }, [data, search, gradeFilter, teacherFilter, lessonFilter])

  const totalPages = data ? Math.ceil(data.count / ITEMS_PER_PAGE) : 0

  const handleSearch = () => {
    setSearch(searchInput)
    setPage(1)
  }

  const handleSearchKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSearch()
  }

  const uniqueTeachers = useMemo(() => {
    const teachers = new Set<string>()
    data?.results?.forEach((g) => g.teacher && teachers.add(g.teacher))
    return Array.from(teachers).sort()
  }, [data])

  const uniqueLessons = useMemo(() => {
    const lessons = new Set<string>()
    data?.results?.forEach((g) => g.lesson && lessons.add(g.lesson))
    return Array.from(lessons).sort()
  }, [data])

  const stats = useMemo(() => {
    const all = data?.results || []
    const gradesList = all.map((g) => g.grade)
    const avg = gradesList.length > 0 ? gradesList.reduce((a, b) => a + b, 0) / gradesList.length : 0
    return {
      total: data?.count ?? all.length,
      average: Math.round(avg * 10) / 10,
      excellent: all.filter((g) => g.grade === 5).length,
      needsImprovement: all.filter((g) => g.grade <= 2).length,
    }
  }, [data])

  const lessons = useMemo(() => lessonsData?.results || [], [lessonsData])
  const students = useMemo(() => studentsData?.results || [], [studentsData])

  // Create form
  const createForm = useForm<GradeForm>({
    resolver: zodResolver(gradeSchema),
    defaultValues: { grade: 0, teacher: "", comment: "" },
  })

  const handleCreate = (formData: GradeForm) => {
    const lessonObj = lessons.find((l: Lesson) => `${l.id}` === formData.lesson)
    const studentObj = students.find((s: Student) => `${s.id}` === formData.student)
    const payload: GradeCreate = {
      lesson: Number(formData.lesson),
      student: Number(formData.student),
      teacher: formData.teacher || lessonObj?.teacher || "",
      grade: formData.grade,
      comment: formData.comment || "",
    }
    createGrade.mutate(payload, {
      onSuccess: () => {
        setShowCreateDialog(false)
        createForm.reset()
      },
    })
  }

  // Edit form
  const editForm = useForm<GradeForm>({
    resolver: zodResolver(gradeSchema),
  })

  const openEdit = (grade: Grade) => {
    setSelected(grade)
    const lessonObj = lessons.find((l: Lesson) => l.topic === grade.lesson || l.id.toString() === grade.lesson)
    const studentObj = students.find((s: Student) => `${s.first_name} ${s.last_name}` === grade.student || s.id.toString() === grade.student)
    editForm.reset({
      lesson: lessonObj ? String(lessonObj.id) : "",
      student: studentObj ? String(studentObj.id) : "",
      teacher: grade.teacher || "",
      grade: grade.grade,
      comment: grade.comment || "",
    })
    setShowEditDialog(true)
  }

  const handleEdit = (formData: GradeForm) => {
    if (!selected) return
    const payload: GradeUpdate = {
      lesson: Number(formData.lesson),
      student: Number(formData.student),
      teacher: formData.teacher,
      grade: formData.grade,
      comment: formData.comment || "",
    }
    updateGrade.mutate(
      { id: selected.id, data: payload },
      { onSuccess: () => { setShowEditDialog(false); setSelected(null) } },
    )
  }

  // Detail
  const openDetail = (grade: Grade) => {
    setSelected(grade)
    setShowDetailDialog(true)
  }

  // Delete
  const openDelete = (grade: Grade) => {
    setSelected(grade)
    setShowDeleteDialog(true)
  }

  const handleDelete = () => {
    if (!selected) return
    deleteGrade.mutate(selected.id, {
      onSuccess: () => { setShowDeleteDialog(false); setSelected(null) },
    })
  }

  const gradeOptions = [
    { value: 0, label: t("grades.allGrades") },
    { value: 5, label: `5 — ${t("grades.excellent")}` },
    { value: 4, label: `4 — ${t("grades.good")}` },
    { value: 3, label: `3 — ${t("grades.average")}` },
    { value: 2, label: `2 — ${t("grades.weak")}` },
    { value: 1, label: `1 — ${t("grades.poor")}` },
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
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/20 ring-1 ring-white/10">
              <GraduationCap className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                {t("grades.title")}
              </h1>
              <p className="text-sm text-muted-foreground">{t("grades.subtitle")}</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
            className={`transition-all duration-200 ${showFilters ? "bg-primary/10 border-primary/30 text-primary" : ""}`}
          >
            <Filter className="mr-1.5 h-4 w-4" />
            {t("grades.filters")}
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="transition-all duration-200"
          >
            <FileSpreadsheet className="mr-1.5 h-4 w-4" />
            {t("grades.export")}
          </Button>
          <Button
            onClick={() => setShowCreateDialog(true)}
            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg shadow-blue-500/20 transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/30"
            size="lg"
          >
            <Plus className="mr-2 h-4 w-4" />
            Add Grade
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
          { label: "Total Grades", value: stats.total, icon: Award, gradient: "from-blue-500 to-purple-600", shadow: "shadow-blue-500/10" },
          { label: "Average Grade", value: stats.average, icon: TrendingUp, gradient: "from-emerald-500 to-teal-600", shadow: "shadow-emerald-500/10", suffix: "" },
          { label: "Excellent (5)", value: stats.excellent, icon: Star, gradient: "from-amber-500 to-yellow-600", shadow: "shadow-amber-500/10" },
          { label: "Needs Improvement", value: stats.needsImprovement, icon: TrendingDown, gradient: "from-orange-500 to-pink-600", shadow: "shadow-orange-500/10" },
        ].map((stat, i) => (
          <motion.div key={stat.label} custom={i} variants={statCardVariants}>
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
                          className={stat.label === "Average Grade" && stat.value > 0 ? (stat.value >= 4 ? "text-emerald-500" : stat.value >= 3 ? "text-amber-500" : "text-red-500") : ""}
                        >
                          {stat.value}{"suffix" in stat ? "" : ""}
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
              placeholder={t("grades.searchPlaceholder")}
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyDown={handleSearchKeyDown}
              className="pl-10 h-11 bg-card border-muted/50 focus-visible:ring-blue-500/30 transition-all duration-200 rounded-xl"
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
            {gradeOptions.map((opt) => (
              <button
                key={opt.value}
                onClick={() => { setGradeFilter(opt.value); setPage(1) }}
                className={`px-3.5 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                  gradeFilter === opt.value
                    ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-md shadow-blue-500/20"
                    : "bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden"
            >
              <div className="flex flex-col sm:flex-row gap-3 pt-2 pb-1">
                <div className="flex-1">
                  <select
                    value={teacherFilter}
                    onChange={(e) => { setTeacherFilter(e.target.value); setPage(1) }}
                    className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 transition-all"
                  >
                    <option value="">{t("grades.allTeachers")}</option>
                    {uniqueTeachers.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
                <div className="flex-1">
                  <select
                    value={lessonFilter}
                    onChange={(e) => { setLessonFilter(e.target.value); setPage(1) }}
                    className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 transition-all"
                  >
                    <option value="">{t("grades.allLessons")}</option>
                    {uniqueLessons.map((l) => (
                      <option key={l} value={l}>{l}</option>
                    ))}
                  </select>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* === Grades Grid === */}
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
                    <div className="flex items-center gap-3">
                      <Skeleton className="h-12 w-12 rounded-full" />
                      <div className="space-y-2 flex-1">
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-3 w-1/2" />
                      </div>
                      <Skeleton className="h-8 w-16 rounded-lg" />
                    </div>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Skeleton key={s} className="h-5 w-5 rounded" />
                      ))}
                    </div>
                    <div className="space-y-2">
                      <Skeleton className="h-3 w-full" />
                      <Skeleton className="h-3 w-4/5" />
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
            <p className="text-xl font-semibold text-destructive">Failed to load grades</p>
            <p className="text-sm text-muted-foreground mt-1.5">Please check your connection and try again</p>
          </motion.div>
        ) : grades.length === 0 ? (
          <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20">
            <div className="h-24 w-24 rounded-3xl bg-gradient-to-br from-blue-500/10 to-purple-600/10 flex items-center justify-center mx-auto mb-6">
              <GraduationCap className="h-12 w-12 text-blue-500/40" />
            </div>
            <p className="text-2xl font-semibold text-muted-foreground">
              {search || gradeFilter !== 0 || teacherFilter || lessonFilter
                ? "No grades match your criteria"
                : "No grades recorded yet"}
            </p>
            <p className="text-sm text-muted-foreground/70 mt-2 max-w-md mx-auto">
              {search || gradeFilter !== 0 || teacherFilter || lessonFilter
                ? "Try adjusting your search or filters to find what you're looking for"
                : "Start recording student performance by clicking 'Add Grade' to create the first entry"
              }
            </p>
            {!search && gradeFilter === 0 && !teacherFilter && !lessonFilter && (
              <Button
                onClick={() => setShowCreateDialog(true)}
                className="mt-6 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg"
              >
                <Plus className="mr-2 h-4 w-4" />
                Add First Grade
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
            {grades.map((grade: Grade) => (
              <motion.div key={grade.id} variants={cardVariants} whileHover="hover" layout>
                <Card className="group overflow-hidden border-0 bg-card shadow-md hover:shadow-xl transition-all duration-300 h-full flex flex-col rounded-2xl relative">
                  {/* Grade color accent bar */}
                  <div className={`h-1.5 w-full shrink-0 ${
                    grade.grade === 5 ? "bg-emerald-500" :
                    grade.grade === 4 ? "bg-blue-500" :
                    grade.grade === 3 ? "bg-amber-500" :
                    grade.grade === 2 ? "bg-orange-500" : "bg-red-500"
                  }`} />

                  <CardContent className="p-0 flex flex-col h-full">
                    <div className="p-5 pb-4">
                      {/* Top row: Avatar + Name + Grade badge */}
                      <div className="flex items-start justify-between gap-3 mb-4">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="shrink-0">
                            <div className="h-12 w-12 rounded-full ring-2 ring-background shadow-lg overflow-hidden">
                              <Avatar className="h-full w-full">
                                <AvatarFallback className="bg-transparent">
                                  <div className={`flex h-full w-full items-center justify-center rounded-full bg-gradient-to-br ${getAvatarColor(grade.student)} text-white font-bold text-sm`}>
                                    {getInitials(grade.student)}
                                  </div>
                                </AvatarFallback>
                              </Avatar>
                            </div>
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-[15px] leading-tight truncate">{grade.student}</p>
                            <div className="flex items-center gap-1.5 mt-0.5">
                              <BookOpen className="h-3 w-3 text-muted-foreground/60" />
                              <p className="text-xs text-muted-foreground/70 truncate">{grade.lesson}</p>
                            </div>
                          </div>
                        </div>
                        <div className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl border ${GRADE_BG[grade.grade]}`}>
                          <span className={`text-lg font-bold ${GRADE_COLORS[grade.grade]}`}>{grade.grade}</span>
                          <span className={`text-xs font-medium ${GRADE_COLORS[grade.grade]}`}>/ 5</span>
                        </div>
                      </div>

                      {/* Stars */}
                      <div className="mb-3">
                        <StarDisplay grade={grade.grade} size="md" animated />
                      </div>

                      {/* Comment */}
                      {grade.comment && (
                        <div className="flex items-start gap-2 bg-muted/30 rounded-xl p-3">
                          <MessageSquare className="h-3.5 w-3.5 text-muted-foreground/60 mt-0.5 shrink-0" />
                          <p className="text-sm text-muted-foreground/80 leading-relaxed line-clamp-2">{grade.comment}</p>
                        </div>
                      )}
                    </div>

                    {/* Footer */}
                    <div className="mt-auto px-5 py-3 border-t bg-muted/10 flex items-center justify-between">
                      <div className="flex items-center gap-2 min-w-0">
                        <User className="h-3.5 w-3.5 text-muted-foreground/60 shrink-0" />
                        <span className="text-xs text-muted-foreground truncate">{grade.teacher || "N/A"}</span>
                        {grade.created_at && (
                          <>
                            <span className="text-muted-foreground/30">·</span>
                            <Calendar className="h-3.5 w-3.5 text-muted-foreground/60 shrink-0" />
                            <span className="text-xs text-muted-foreground/70">
                              {new Date(grade.created_at).toLocaleDateString()}
                            </span>
                          </>
                        )}
                      </div>
                      <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200 shrink-0">
                        <button
                          onClick={() => openDetail(grade)}
                          className="h-8 w-8 rounded-lg hover:bg-primary/10 text-muted-foreground hover:text-primary transition-all flex items-center justify-center"
                          title={t("grades.viewDetails")}
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => openEdit(grade)}
                          className="h-8 w-8 rounded-lg hover:bg-blue-500/10 text-muted-foreground hover:text-blue-500 transition-all flex items-center justify-center"
                          title={t("grades.edit")}
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => openDelete(grade)}
                          className="h-8 w-8 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-all flex items-center justify-center"
                          title={t("grades.delete")}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* === Pagination === */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between bg-card/50 backdrop-blur-sm rounded-2xl border p-4">
          <p className="text-sm text-muted-foreground">
            Page {page} of {totalPages}
            <span className="ml-1.5 text-muted-foreground/60">({data?.count} total records)</span>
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
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="rounded-xl"
            >
              Next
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
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
                <Plus className="h-5 w-5 text-white" />
              </div>
              <div>
                <DialogTitle className="text-xl">Record New Grade</DialogTitle>
                <DialogDescription>{t("grades.addRecord")}</DialogDescription>
              </div>
            </div>
          </DialogHeader>
          <form onSubmit={createForm.handleSubmit(handleCreate)} className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">{t("grades.lesson")} *</label>
                <select
                  className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 transition-all"
                  {...createForm.register("lesson")}
                  onChange={(e) => {
                    createForm.setValue("lesson", e.target.value)
                    const lessonObj = lessons.find((l: Lesson) => `${l.id}` === e.target.value)
                    if (lessonObj?.teacher) {
                      createForm.setValue("teacher", lessonObj.teacher)
                    }
                  }}
                >
                  <option value="">{t("grades.selectLesson")}</option>
                  {lessons.map((l: Lesson) => (
                    <option key={l.id} value={l.id}>{l.topic} ({l.lesson_date})</option>
                  ))}
                </select>
                {createForm.formState.errors.lesson && (
                  <p className="text-sm text-destructive">{createForm.formState.errors.lesson.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">{t("grades.student")} *</label>
                <select
                  className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 transition-all"
                  {...createForm.register("student")}
                >
                  <option value="">{t("grades.selectStudent")}</option>
                  {students.map((s: Student) => (
                    <option key={s.id} value={s.id}>{s.first_name} {s.last_name}</option>
                  ))}
                </select>
                {createForm.formState.errors.student && (
                  <p className="text-sm text-destructive">{createForm.formState.errors.student.message}</p>
                )}
              </div>
            </div>

            <Input
              label={t("grades.teacher") + " *"}
              error={createForm.formState.errors.teacher?.message}
              placeholder={t("grades.teacherName")}
              {...createForm.register("teacher")}
            />

            <div className="space-y-3">
              <label className="text-sm font-medium block">{t("grades.grade")} *</label>
              <div className="bg-muted/30 rounded-xl p-4 border">
                <StarSelector
                  value={createForm.watch("grade")}
                  onChange={(grade) => createForm.setValue("grade", grade, { shouldValidate: true })}
                />
              </div>
              {createForm.formState.errors.grade && (
                <p className="text-sm text-destructive">{createForm.formState.errors.grade.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">{t("grades.comment")}</label>
              <textarea
                className="flex w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 min-h-[80px] transition-all resize-none"
                placeholder={t("grades.notesPlaceholder")}
                {...createForm.register("comment")}
              />
            </div>

            <DialogFooter className="gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setShowCreateDialog(false)}>{t("grades.cancel")}</Button>
              <Button
                type="submit"
                disabled={createGrade.isPending}
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white min-w-[140px]"
              >
                {createGrade.isPending ? (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" />{t("grades.recording")}...</>
                ) : (
                  t("grades.recordGrade")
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
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
                <Edit className="h-5 w-5 text-white" />
              </div>
              <div>
                <DialogTitle className="text-xl">{t("grades.editTitle")}</DialogTitle>
                <DialogDescription>{t("grades.updateRecord")}</DialogDescription>
              </div>
            </div>
          </DialogHeader>
          <form onSubmit={editForm.handleSubmit(handleEdit)} className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">{t("grades.lesson")} *</label>
                <select
                  className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 transition-all"
                  {...editForm.register("lesson")}
                >
                  <option value="">{t("grades.selectLesson")}</option>
                  {lessons.map((l: Lesson) => (
                    <option key={l.id} value={l.id}>{l.topic} ({l.lesson_date})</option>
                  ))}
                </select>
                {editForm.formState.errors.lesson && (
                  <p className="text-sm text-destructive">{editForm.formState.errors.lesson.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">{t("grades.student")} *</label>
                <select
                  className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 transition-all"
                  {...editForm.register("student")}
                >
                  <option value="">{t("grades.selectStudent")}</option>
                  {students.map((s: Student) => (
                    <option key={s.id} value={s.id}>{s.first_name} {s.last_name}</option>
                  ))}
                </select>
                {editForm.formState.errors.student && (
                  <p className="text-sm text-destructive">{editForm.formState.errors.student.message}</p>
                )}
              </div>
            </div>

            <Input
              label={t("grades.teacher") + " *"}
              error={editForm.formState.errors.teacher?.message}
              placeholder={t("grades.teacherName")}
              {...editForm.register("teacher")}
            />

            <div className="space-y-3">
              <label className="text-sm font-medium block">{t("grades.grade")} *</label>
              <div className="bg-muted/30 rounded-xl p-4 border">
                <StarSelector
                  value={editForm.watch("grade")}
                  onChange={(grade) => editForm.setValue("grade", grade, { shouldValidate: true })}
                />
              </div>
              {editForm.formState.errors.grade && (
                <p className="text-sm text-destructive">{editForm.formState.errors.grade.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">{t("grades.comment")}</label>
              <textarea
                className="flex w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 min-h-[80px] transition-all resize-none"
                placeholder={t("grades.notesPlaceholder")}
                {...editForm.register("comment")}
              />
            </div>

            <DialogFooter className="gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setShowEditDialog(false)}>{t("grades.cancel")}</Button>
              <Button
                type="submit"
                disabled={updateGrade.isPending}
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white min-w-[140px]"
              >
                {updateGrade.isPending ? (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" />{t("grades.saving")}...</>
                ) : (
                  t("grades.saveChanges")
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* === Detail Dialog === */}
      <Dialog open={showDetailDialog} onOpenChange={setShowDetailDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="sr-only">Grade Details</DialogTitle>
          </DialogHeader>
          {selected && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              {/* Profile header */}
              <div className="flex flex-col items-center text-center pt-2">
                <div className="h-20 w-20 rounded-full ring-4 ring-background shadow-xl overflow-hidden mb-4">
                  <Avatar className="h-full w-full">
                    <AvatarFallback className="bg-transparent">
                      <div className={`flex h-full w-full items-center justify-center rounded-full bg-gradient-to-br ${getAvatarColor(selected.student)} text-white font-bold text-xl`}>
                        {getInitials(selected.student)}
                      </div>
                    </AvatarFallback>
                  </Avatar>
                </div>
                <h2 className="text-xl font-bold">{selected.student}</h2>
                <p className="text-sm text-muted-foreground mt-0.5">{selected.lesson}</p>
              </div>

              {/* Grade visualization */}
              <div className={`rounded-2xl p-5 border text-center ${
                selected.grade === 5 ? "bg-emerald-500/5 border-emerald-500/20" :
                selected.grade === 4 ? "bg-blue-500/5 border-blue-500/20" :
                selected.grade === 3 ? "bg-amber-500/5 border-amber-500/20" :
                selected.grade === 2 ? "bg-orange-500/5 border-orange-500/20" :
                "bg-red-500/5 border-red-500/20"
              }`}>
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 200, damping: 15 }}
                  className="text-5xl font-bold mb-2"
                >
                  <span className={
                    selected.grade === 5 ? "text-emerald-500" :
                    selected.grade === 4 ? "text-blue-500" :
                    selected.grade === 3 ? "text-amber-500" :
                    selected.grade === 2 ? "text-orange-500" : "text-red-500"
                  }>{selected.grade}</span>
                  <span className="text-2xl text-muted-foreground/40">/5</span>
                </motion.div>
                <StarDisplay grade={selected.grade} size="lg" animated />
                <p className={`text-sm font-semibold mt-2 ${
                  selected.grade === 5 ? "text-emerald-500" :
                  selected.grade === 4 ? "text-blue-500" :
                  selected.grade === 3 ? "text-amber-500" :
                  selected.grade === 2 ? "text-orange-500" : "text-red-500"
                }`}>
                  {GRADE_LABELS[selected.grade]}
                </p>
              </div>

              {/* Info grid */}
              <div className="rounded-xl bg-muted/30 p-5 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-[11px] uppercase tracking-wider text-muted-foreground/70 flex items-center gap-1.5">
                      <BookOpen className="h-3 w-3" /> Lesson
                    </p>
                    <p className="text-sm font-medium">{selected.lesson || "—"}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[11px] uppercase tracking-wider text-muted-foreground/70 flex items-center gap-1.5">
                      <User className="h-3 w-3" /> Teacher
                    </p>
                    <p className="text-sm font-medium">{selected.teacher || "—"}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[11px] uppercase tracking-wider text-muted-foreground/70 flex items-center gap-1.5">
                      <Award className="h-3 w-3" /> Grade
                    </p>
                    <p className="text-sm font-medium">{selected.grade}/5 — {GRADE_LABELS[selected.grade]}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[11px] uppercase tracking-wider text-muted-foreground/70 flex items-center gap-1.5">
                      <Calendar className="h-3 w-3" /> Date
                    </p>
                    <p className="text-sm font-medium">
                      {selected.created_at
                        ? new Date(selected.created_at).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          })
                        : "—"}
                    </p>
                  </div>
                </div>
                {selected.comment && (
                  <div className="border-t pt-4">
                    <p className="text-[11px] uppercase tracking-wider text-muted-foreground/70 flex items-center gap-1.5 mb-2">
                      <MessageSquare className="h-3 w-3" /> Comment
                    </p>
                    <p className="text-sm text-muted-foreground/80 bg-background/50 rounded-lg p-3 border">
                      {selected.comment}
                    </p>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  className="flex-1 rounded-xl"
                  onClick={() => { setShowDetailDialog(false); openEdit(selected) }}
                >
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
                </Button>
                <Button
                  variant="destructive"
                  className="flex-1 rounded-xl"
                  onClick={() => { setShowDetailDialog(false); openDelete(selected) }}
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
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
                <DialogTitle className="text-lg">{t("grades.deleteTitle")}</DialogTitle>
                <DialogDescription>
                  {t("grades.deleteDescription")}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
          {selected && (
            <div className="flex items-center gap-3 bg-muted/30 rounded-xl p-3.5">
              <div className="h-10 w-10 rounded-full overflow-hidden shrink-0">
                <Avatar className="h-full w-full">
                  <AvatarFallback className="bg-transparent">
                    <div className={`flex h-full w-full items-center justify-center rounded-full bg-gradient-to-br ${getAvatarColor(selected.student)} text-white font-bold text-sm`}>
                      {getInitials(selected.student)}
                    </div>
                  </AvatarFallback>
                </Avatar>
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-medium text-sm truncate">{selected.student}</p>
                <p className="text-xs text-muted-foreground truncate">{selected.lesson}</p>
              </div>
              <div className={`shrink-0 px-2.5 py-1 rounded-lg border ${
                selected.grade === 5 ? "bg-emerald-500/10 border-emerald-500/20" :
                selected.grade === 4 ? "bg-blue-500/10 border-blue-500/20" :
                selected.grade === 3 ? "bg-amber-500/10 border-amber-500/20" :
                selected.grade === 2 ? "bg-orange-500/10 border-orange-500/20" :
                "bg-red-500/10 border-red-500/20"
              }`}>
                <span className={`text-sm font-bold ${
                  selected.grade === 5 ? "text-emerald-500" :
                  selected.grade === 4 ? "text-blue-500" :
                  selected.grade === 3 ? "text-amber-500" :
                  selected.grade === 2 ? "text-orange-500" : "text-red-500"
                }`}>{selected.grade}</span>
              </div>
            </div>
          )}
          <p className="text-sm text-muted-foreground bg-destructive/5 rounded-xl p-3.5 border border-destructive/10">
            {t("grades.deleteWarning")}
          </p>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>{t("grades.cancel")}</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={deleteGrade.isPending}>
              {deleteGrade.isPending ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" />{t("grades.deleting")}...</>
              ) : (
                t("grades.deleteGrade")
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  )
}
