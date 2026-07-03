import { useState, useMemo } from "react"
import { useTranslation } from "react-i18next"
import { motion } from "framer-motion"
import {
  GraduationCap, Users, UserCheck, BookOpen, Target, Star, ClipboardCheck, Download, Search, Trophy, BarChart3,
} from "lucide-react"
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from "recharts"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import { useTeachersReport } from "@/hooks/useReports"
import { cn } from "@/utils/cn"

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { transition: { staggerChildren: 0.07 } },
}

const statCardVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.95 },
  visible: (i: number) => ({
    opacity: 1, y: 0, scale: 1,
    transition: { delay: i * 0.08, duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] as const },
  }),
}

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1, y: 0,
    transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] as const },
  },
}

function AnimatedCounter({ value, suffix = "" }: { value: number; suffix?: string }) {
  const display = useMemo(() => {
    if (value >= 1_000_000) return (value / 1_000_000).toFixed(1) + "M" + suffix
    if (value >= 1_000) return (value / 1_000).toFixed(1) + "K" + suffix
    return value.toLocaleString() + suffix
  }, [value, suffix])
  return <span>{display}</span>
}

function CircularProgress({ value, size = 140, strokeWidth = 10, color }: { value: number; size?: number; strokeWidth?: number; color: string }) {
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (value / 100) * circumference

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="hsl(var(--muted))" strokeWidth={strokeWidth} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.5, ease: [0.25, 0.46, 0.45, 0.94] as const }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-bold" style={{ color }}>{value}%</span>
      </div>
    </div>
  )
}

function ProgressBar({ value, color }: { value: number; color: string }) {
  return (
    <div className="h-3 w-full rounded-full bg-muted overflow-hidden">
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${value}%` }}
        transition={{ duration: 1.2, ease: [0.25, 0.46, 0.45, 0.94] as const }}
        className="h-full rounded-full"
        style={{ background: color }}
      />
    </div>
  )
}

const kpiCards = (t: (key: string) => string) => [
  { key: "total_teachers", label: t("teachersReport.totalTeachers"), icon: Users, gradient: "from-violet-500 to-purple-600", shadow: "shadow-violet-500/20" },
  { key: "active_teachers", label: t("teachersReport.activeTeachers"), icon: UserCheck, gradient: "from-emerald-500 to-green-600", shadow: "shadow-emerald-500/20" },
  { key: "lessons_conducted", label: t("teachersReport.lessonsConducted"), icon: BookOpen, gradient: "from-blue-500 to-cyan-600", shadow: "shadow-blue-500/20" },
  { key: "attendance_performance", label: t("teachersReport.attendancePerf"), icon: Target, gradient: "from-amber-500 to-orange-600", shadow: "shadow-amber-500/20" },
  { key: "average_student_grade", label: t("teachersReport.avgStudentGrade"), icon: Star, gradient: "from-rose-500 to-pink-600", shadow: "shadow-rose-500/20" },
  { key: "exam_results", label: t("teachersReport.examResults"), icon: ClipboardCheck, gradient: "from-indigo-500 to-violet-600", shadow: "shadow-indigo-500/20" },
  { key: "homework_completion_rate", label: t("teachersReport.homeworkCompl"), icon: BarChart3, gradient: "from-teal-500 to-emerald-600", shadow: "shadow-teal-500/20" },
]

const kpiSuffixes: Record<string, string> = {
  total_teachers: "",
  active_teachers: "",
  lessons_conducted: "",
  attendance_performance: "%",
  average_student_grade: "",
  exam_results: "%",
  homework_completion_rate: "%",
}

const rankColors = ["#f59e0b", "#94a3b8", "#cd7f32", "#6366f1", "#8b5cf6", "#a855f7", "#d946ef"]

function getInitials(name: string) {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)
}

export function TeachersReport() {
  const { t } = useTranslation()
  const [search, setSearch] = useState("")
  const { data, isLoading } = useTeachersReport({ search: search || undefined })

  const cards = useMemo(() => kpiCards(t), [t])

  const kpis = useMemo(() => {
    if (!data) return cards.map((k) => ({ ...k, value: 0 }))
    return cards.map((k) => ({
      ...k,
      value: (data as Record<string, number | undefined>)[k.key] ?? 0,
    }))
  }, [data])

  const ranking = data?.teacher_ranking || []

  const filteredRanking = useMemo(() => {
    if (!search) return ranking
    return ranking.filter((r) => r.teacher.toLowerCase().includes(search.toLowerCase()))
  }, [ranking, search])

  const averageGrade = data?.average_student_grade ?? 0
  const gradeColor = averageGrade >= 4.5 ? "#10b981" : averageGrade >= 3.5 ? "#f59e0b" : averageGrade >= 2.5 ? "#f97316" : "#ef4444"

  const attendanceValue = data?.attendance_performance ?? 0
  const attendanceColor = attendanceValue >= 80 ? "#10b981" : attendanceValue >= 60 ? "#f59e0b" : "#ef4444"

  const homeworkRate = data?.homework_completion_rate ?? 0
  const homeworkColor = homeworkRate >= 80 ? "#10b981" : homeworkRate >= 60 ? "#f59e0b" : "#ef4444"

  if (isLoading) {
    return (
      <div className="space-y-6 pb-8">
        <div className="flex items-center gap-3 mb-1">
          <Skeleton className="h-12 w-12 rounded-2xl" />
          <div>
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-32 mt-1" />
          </div>
        </div>
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 7 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-2xl" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 pb-8">
      {/* Header */}
      <motion.div variants={fadeUp} initial="hidden" animate="visible" className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center shadow-lg shadow-purple-500/20 ring-1 ring-white/10">
              <GraduationCap className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                {t("teachersReport.title")}
              </h1>
              <p className="text-sm text-muted-foreground">{t("teachersReport.subtitle")}</p>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="rounded-xl text-xs">
            <Download className="h-3.5 w-3.5 mr-1.5" />
            {t("teachersReport.exportCsv")}
          </Button>
          <Button variant="outline" size="sm" className="rounded-xl text-xs">
            <Download className="h-3.5 w-3.5 mr-1.5" />
            {t("teachersReport.exportPdf")}
          </Button>
        </div>
      </motion.div>

      {/* KPI Cards */}
      <motion.div variants={containerVariants} initial="hidden" animate="visible" className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {kpis.map((kpi, idx) => (
          <motion.div key={kpi.key} custom={idx} variants={statCardVariants} whileHover="hover">
            <Card className={cn("relative overflow-hidden rounded-2xl border-0 bg-gradient-to-br text-white shadow-xl", kpi.gradient, kpi.shadow)}>
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className="h-10 w-10 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-sm">
                    <kpi.icon className="h-5 w-5" />
                  </div>
                </div>
                <p className="text-sm opacity-80 font-medium">{kpi.label}</p>
                <p className="text-2xl font-bold mt-1">
                  <AnimatedCounter value={kpi.value} suffix={kpiSuffixes[kpi.key]} />
                </p>
              </CardContent>
              <div className="absolute -bottom-4 -right-4 h-24 w-24 rounded-full bg-white/5" />
              <div className="absolute -bottom-8 -right-8 h-32 w-32 rounded-full bg-white/5" />
            </Card>
          </motion.div>
        ))}
      </motion.div>

      {/* Search + Ranking Chart + Leaderboard Row */}
      <motion.div variants={fadeUp} initial="hidden" animate="visible" className="grid gap-6 lg:grid-cols-3">
        {/* Teacher Ranking Chart */}
        <div className="lg:col-span-2">
          <Card className="rounded-2xl border bg-card/50 backdrop-blur-sm shadow-sm overflow-hidden h-full">
            <div className="p-5 pb-0">
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <Trophy className="h-5 w-5 text-amber-500" />
                  <h2 className="text-lg font-semibold">{t("teachersReport.teacherRanking")}</h2>
                </div>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder={t("teachersReport.searchTeachers")}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-9 rounded-xl h-9 text-sm w-52"
                  />
                </div>
              </div>
              <Separator className="my-4" />
            </div>
            <CardContent>
              {ranking.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  <Trophy className="h-12 w-12 mb-3 opacity-30" />
                  <p className="text-sm">{t("teachersReport.noRankingData")}</p>
                </div>
              ) : (
                <div className="h-[350px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={ranking} layout="vertical" margin={{ top: 5, right: 30, left: 80, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
                      <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={12} domain={[0, "dataMax + 10"]} />
                      <YAxis dataKey="teacher" type="category" stroke="hsl(var(--muted-foreground))" fontSize={12} width={80} tickLine={false} axisLine={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "8px",
                        }}
                        formatter={(value: any) => [value ?? 0, t("teachersReport.score")]}
                      />
                      <Bar dataKey="score" radius={[0, 6, 6, 0]} barSize={24}>
                        {ranking.map((_, idx) => (
                          <Cell key={idx} fill={rankColors[idx % rankColors.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Leaderboard-style ranking list */}
        <div>
          <Card className="rounded-2xl border bg-card/50 backdrop-blur-sm shadow-sm overflow-hidden h-full">
            <div className="p-5 pb-0">
              <div className="flex items-center gap-2 mb-1">
                <Trophy className="h-5 w-5 text-amber-500" />
                <h2 className="text-lg font-semibold">{t("teachersReport.leaderboard")}</h2>
              </div>
              <Separator className="my-4" />
            </div>
            <CardContent>
              {filteredRanking.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  <Trophy className="h-12 w-12 mb-3 opacity-30" />
                  <p className="text-sm">{search ? t("teachersReport.noTeachersMatch") : t("teachersReport.noRankingData")}</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredRanking.map((entry, idx) => {
                    const position = ranking.indexOf(entry) + 1
                    const medalColors = ["bg-amber-500", "bg-gray-400", "bg-amber-700"]
                    const posBg = position <= 3 ? medalColors[position - 1] : "bg-muted text-muted-foreground"
                    return (
                      <motion.div
                        key={entry.teacher}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.05, ease: [0.25, 0.46, 0.45, 0.94] as const }}
                        className="flex items-center gap-3 p-3 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors"
                      >
                        <div className={cn("flex items-center justify-center h-8 w-8 rounded-full text-sm font-bold text-white shrink-0", posBg)}>
                          {position}
                        </div>
                        <Avatar className="h-9 w-9 ring-2 ring-background shrink-0">
                          <AvatarFallback className="bg-gradient-to-br from-purple-500 to-pink-500 text-white text-xs">
                            {getInitials(entry.teacher)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold truncate">{entry.teacher}</p>
                          <p className="text-xs text-muted-foreground">{t("teachersReport.score")}: {entry.score}</p>
                        </div>
                        <Badge variant="outline" className={cn(
                          "rounded-full text-xs px-2.5",
                          position === 1 && "bg-amber-500/10 text-amber-600 border-amber-200",
                          position === 2 && "bg-gray-500/10 text-gray-600 border-gray-200",
                          position === 3 && "bg-amber-700/10 text-amber-800 border-amber-300",
                        )}>
                          #{position}
                        </Badge>
                      </motion.div>
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </motion.div>

      {/* Bottom row: Attendance, Avg Grade, Homework */}
      <motion.div variants={fadeUp} initial="hidden" animate="visible" className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {/* Attendance Performance - Circular Gauge */}
        <Card className="rounded-2xl border bg-card/50 backdrop-blur-sm shadow-sm overflow-hidden">
          <div className="p-5 pb-0">
            <div className="flex items-center gap-2 mb-1">
              <Target className="h-5 w-5 text-emerald-500" />
              <h2 className="text-lg font-semibold">{t("teachersReport.attendancePerformance")}</h2>
            </div>
            <Separator className="my-4" />
          </div>
          <CardContent>
            <div className="flex flex-col items-center justify-center py-4">
              <CircularProgress value={attendanceValue} color={attendanceColor} />
              <p className="text-sm text-muted-foreground mt-4 text-center">
                {attendanceValue >= 80 ? t("teachersReport.excellentAttendance") :
                 attendanceValue >= 60 ? t("teachersReport.moderateAttendance") :
                 t("teachersReport.lowAttendance")}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Average Student Grade */}
        <Card className="rounded-2xl border bg-card/50 backdrop-blur-sm shadow-sm overflow-hidden">
          <div className="p-5 pb-0">
            <div className="flex items-center gap-2 mb-1">
              <Star className="h-5 w-5 text-amber-500" />
              <h2 className="text-lg font-semibold">{t("teachersReport.averageStudentGrade")}</h2>
            </div>
            <Separator className="my-4" />
          </div>
          <CardContent>
            <div className="flex flex-col items-center justify-center py-4">
              <div className="relative">
                <div className="h-36 w-36 rounded-full flex items-center justify-center" style={{ background: `conic-gradient(${gradeColor} ${(averageGrade / 5) * 100}%, hsl(var(--muted)) ${(averageGrade / 5) * 100}%)` }}>
                  <div className="h-28 w-28 rounded-full bg-card flex items-center justify-center">
                    <div className="text-center">
                      <motion.span
                        initial={{ opacity: 0, scale: 0.5 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] as const }}
                        className="text-4xl font-bold"
                        style={{ color: gradeColor }}
                      >
                        {averageGrade.toFixed(1)}
                      </motion.span>
                      <p className="text-xs text-muted-foreground mt-1">/ 5.0</p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1.5 mt-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={cn("h-5 w-5", i < Math.round(averageGrade) ? "fill-amber-400 text-amber-400" : "text-muted")}
                  />
                ))}
              </div>
              <p className="text-sm text-muted-foreground mt-3 text-center">
                {averageGrade >= 4.5 ? t("teachersReport.outstandingPerformance") :
                 averageGrade >= 3.5 ? t("teachersReport.goodStanding") :
                 averageGrade >= 2.5 ? t("teachersReport.averagePerformance") :
                 t("teachersReport.belowAverage")}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Homework Completion Rate */}
        <Card className="rounded-2xl border bg-card/50 backdrop-blur-sm shadow-sm overflow-hidden">
          <div className="p-5 pb-0">
            <div className="flex items-center gap-2 mb-1">
              <ClipboardCheck className="h-5 w-5 text-teal-500" />
              <h2 className="text-lg font-semibold">{t("teachersReport.homeworkCompletion")}</h2>
            </div>
            <Separator className="my-4" />
          </div>
          <CardContent>
            <div className="flex flex-col items-center justify-center py-4">
              <CircularProgress value={homeworkRate} color={homeworkColor} />
              <div className="w-full mt-6 space-y-3">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-muted-foreground">{t("teachersReport.completionRate")}</span>
                    <span className="font-semibold" style={{ color: homeworkColor }}>{homeworkRate}%</span>
                  </div>
                  <ProgressBar value={homeworkRate} color={homeworkColor} />
                </div>
                <div className="grid grid-cols-3 gap-2 pt-2 text-center">
                  <div className="rounded-xl bg-muted/30 p-2">
                    <p className="text-xs text-muted-foreground">{t("teachersReport.assigned")}</p>
                    <p className="text-sm font-semibold">{data?.lessons_conducted ?? 0}</p>
                  </div>
                  <div className="rounded-xl bg-muted/30 p-2">
                    <p className="text-xs text-muted-foreground">{t("teachersReport.completed")}</p>
                    <p className="text-sm font-semibold text-emerald-600">
                      {Math.round((homeworkRate / 100) * (data?.lessons_conducted ?? 0))}
                    </p>
                  </div>
                  <div className="rounded-xl bg-muted/30 p-2">
                    <p className="text-xs text-muted-foreground">{t("teachersReport.pending")}</p>
                    <p className="text-sm font-semibold text-rose-600">
                      {(data?.lessons_conducted ?? 0) - Math.round((homeworkRate / 100) * (data?.lessons_conducted ?? 0))}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  )
}
