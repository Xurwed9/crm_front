import { useState, useMemo } from "react"
import { useTranslation } from "react-i18next"
import { motion } from "framer-motion"
import {
  GraduationCap, Users, UserCheck, UserX, Trophy,
  Search, Download, Medal, FileDown,
  BarChart3, ClipboardList, Loader2, ArrowUpDown,
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { useStudentsReport } from "@/hooks/useReports"
import { cn } from "@/utils/cn"
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell,
} from "recharts"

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

const cardVariants = {
  hidden: { opacity: 0, y: 24, scale: 0.97 },
  visible: {
    opacity: 1, y: 0, scale: 1,
    transition: { duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] as const },
  },
  hover: { y: -4, transition: { duration: 0.25 } },
}

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1, y: 0,
    transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] as const },
  },
}

const chartColors = {
  emerald: ["#059669", "#10b981", "#34d399", "#6ee7b7", "#a7f3d0"],
  amber: ["#d97706", "#f59e0b", "#fbbf24", "#fcd34d", "#fde68a"],
  rose: ["#e11d48", "#f43f5e", "#fb7185", "#fda4af", "#fecdd3"],
  blue: ["#2563eb", "#3b82f6", "#60a5fa", "#93c5fd", "#bfdbfe"],
  purple: ["#7c3aed", "#8b5cf6", "#a78bfa", "#c4b5fd", "#ddd6fe"],
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)
}

function getMedal(index: number) {
  if (index === 0) return <Medal className="h-4 w-4 fill-yellow-400 text-yellow-500" />
  if (index === 1) return <Medal className="h-4 w-4 fill-gray-300 text-gray-400" />
  if (index === 2) return <Medal className="h-4 w-4 fill-amber-700 text-amber-800" />
  return null
}

function exportCSV(data: Record<string, unknown>[], filename: string) {
  if (!data.length) return
  const headers = Object.keys(data[0])
  const csv = [headers.join(","), ...data.map((row) => headers.map((h) => row[h]).join(","))].join("\n")
  const blob = new Blob([csv], { type: "text/csv" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = `${filename}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: { value: number }[]; label?: string }) => {
  const { t } = useTranslation()
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl border bg-card/90 backdrop-blur-md px-3 py-2 text-sm shadow-xl">
      <p className="font-medium">{label}</p>
      {payload.map((entry, idx) => (
        <p key={idx} className="text-muted-foreground">
          {t("studentsReport.value")}: <span className="font-semibold text-foreground">{entry.value}</span>
        </p>
      ))}
    </div>
  )
}

export function StudentsReport() {
  const { t } = useTranslation()
  const [search, setSearch] = useState("")
  const { data, isLoading } = useStudentsReport({ search: search || undefined })

  const filteredAttendanceRanking = useMemo(() => {
    if (!data?.attendance_ranking) return []
    let list = [...data.attendance_ranking]
    if (search) {
      const q = search.toLowerCase()
      list = list.filter((s) => s.student.toLowerCase().includes(q))
    }
    return list.sort((a, b) => b.percentage - a.percentage).slice(0, 10)
  }, [data?.attendance_ranking, search])

  const filteredTopStudents = useMemo(() => {
    if (!data?.top_students) return []
    let list = [...data.top_students]
    if (search) {
      const q = search.toLowerCase()
      list = list.filter((s) => s.student.toLowerCase().includes(q))
    }
    return list.sort((a, b) => b.average_grade - a.average_grade).slice(0, 10)
  }, [data?.top_students, search])

  const filteredLowestAttendance = useMemo(() => {
    if (!data?.lowest_attendance) return []
    let list = [...data.lowest_attendance]
    if (search) {
      const q = search.toLowerCase()
      list = list.filter((s) => s.student.toLowerCase().includes(q))
    }
    return list.sort((a, b) => a.percentage - b.percentage).slice(0, 10)
  }, [data?.lowest_attendance, search])

  const filteredHighestGrades = useMemo(() => {
    if (!data?.highest_grades) return []
    let list = [...data.highest_grades]
    if (search) {
      const q = search.toLowerCase()
      list = list.filter((s) => s.student.toLowerCase().includes(q))
    }
    return list.sort((a, b) => b.grade - a.grade).slice(0, 10)
  }, [data?.highest_grades, search])

  const filteredHomework = useMemo(() => {
    if (!data?.homework_completion) return []
    let list = [...data.homework_completion]
    if (search) {
      const q = search.toLowerCase()
      list = list.filter((s) => s.student.toLowerCase().includes(q))
    }
    return list.sort((a, b) => b.completion_rate - a.completion_rate).slice(0, 10)
  }, [data?.homework_completion, search])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">{t("studentsReport.loading")}</p>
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
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/20 ring-1 ring-white/10">
              <GraduationCap className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                {t("studentsReport.title")}
              </h1>
              <p className="text-sm text-muted-foreground">{t("studentsReport.subtitle")}</p>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            className="rounded-xl text-xs"
            onClick={() => {
              if (data?.attendance_ranking) exportCSV(
                data.attendance_ranking.map((s) => ({ student: s.student, attendance_percentage: s.percentage })),
                "attendance_ranking"
              )
            }}
          >
            <Download className="h-3.5 w-3.5 mr-1.5" />
            {t("studentsReport.exportCsv")}
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="rounded-xl text-xs"
            onClick={() => {
              if (data?.top_students) exportCSV(
                data.top_students.map((s) => ({ student: s.student, average_grade: s.average_grade })),
                "top_students"
              )
            }}
          >
            <FileDown className="h-3.5 w-3.5 mr-1.5" />
            {t("studentsReport.exportReport")}
          </Button>
        </div>
      </motion.div>

      {/* KPI Cards */}
      <motion.div variants={containerVariants} initial="hidden" animate="visible" className="grid gap-4 grid-cols-1 sm:grid-cols-3">
        <motion.div custom={0} variants={statCardVariants} whileHover="hover">
          <Card className="relative overflow-hidden rounded-2xl border-0 bg-gradient-to-br from-emerald-500 to-emerald-600 text-white shadow-xl shadow-emerald-500/20">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="h-10 w-10 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-sm">
                  <Users className="h-5 w-5" />
                </div>
              </div>
              <p className="text-sm opacity-80 font-medium">{t("studentsReport.totalStudents")}</p>
              <p className="text-2xl font-bold mt-1">{data?.total_students ?? 0}</p>
            </CardContent>
            <div className="absolute -bottom-4 -right-4 h-24 w-24 rounded-full bg-white/5" />
            <div className="absolute -bottom-8 -right-8 h-32 w-32 rounded-full bg-white/5" />
          </Card>
        </motion.div>

        <motion.div custom={1} variants={statCardVariants} whileHover="hover">
          <Card className="relative overflow-hidden rounded-2xl border-0 bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-xl shadow-amber-500/20">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="h-10 w-10 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-sm">
                  <UserCheck className="h-5 w-5" />
                </div>
              </div>
              <p className="text-sm opacity-80 font-medium">{t("studentsReport.activeStudents")}</p>
              <p className="text-2xl font-bold mt-1">{data?.active_students ?? 0}</p>
            </CardContent>
            <div className="absolute -bottom-4 -right-4 h-24 w-24 rounded-full bg-white/5" />
            <div className="absolute -bottom-8 -right-8 h-32 w-32 rounded-full bg-white/5" />
          </Card>
        </motion.div>

        <motion.div custom={2} variants={statCardVariants} whileHover="hover">
          <Card className="relative overflow-hidden rounded-2xl border-0 bg-gradient-to-br from-slate-500 to-slate-700 text-white shadow-xl shadow-slate-500/20">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="h-10 w-10 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-sm">
                  <UserX className="h-5 w-5" />
                </div>
              </div>
              <p className="text-sm opacity-80 font-medium">{t("studentsReport.inactiveStudents")}</p>
              <p className="text-2xl font-bold mt-1">{data?.inactive_students ?? 0}</p>
            </CardContent>
            <div className="absolute -bottom-4 -right-4 h-24 w-24 rounded-full bg-white/5" />
            <div className="absolute -bottom-8 -right-8 h-32 w-32 rounded-full bg-white/5" />
          </Card>
        </motion.div>
      </motion.div>

      {/* Search + Filters */}
      <motion.div variants={fadeUp} initial="hidden" animate="visible" className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-card/50 backdrop-blur-sm rounded-2xl border p-3 shadow-sm">
        <div className="flex items-center gap-2 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder={t("studentsReport.searchStudents")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 rounded-xl h-9 text-sm"
            />
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="rounded-xl text-xs">
            <BarChart3 className="h-3.5 w-3.5 mr-1.5" />
            {t("studentsReport.viewCharts")}
          </Button>
          <Button variant="outline" size="sm" className="rounded-xl text-xs">
            <ClipboardList className="h-3.5 w-3.5 mr-1.5" />
            {t("studentsReport.fullReport")}
          </Button>
        </div>
      </motion.div>

      {/* Attendance Ranking - Horizontal Bar Chart */}
      <motion.div variants={fadeUp} initial="hidden" animate="visible">
        <Card className="rounded-2xl border bg-card/50 backdrop-blur-sm shadow-sm overflow-hidden">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/20">
                  <Trophy className="h-4 w-4 text-white" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold">{t("studentsReport.attendanceRanking")}</h2>
                  <p className="text-xs text-muted-foreground">{t("studentsReport.attendanceRankingDesc")}</p>
                </div>
              </div>
              <Badge variant="outline" className="rounded-full text-xs">
                <ArrowUpDown className="h-3 w-3 mr-1" />
                {t("studentsReport.top")} {filteredAttendanceRanking.length}
              </Badge>
            </div>
            <div className="h-[300px]">
              {filteredAttendanceRanking.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={filteredAttendanceRanking} layout="vertical" margin={{ top: 5, right: 30, left: 80, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
                    <XAxis
                      type="number"
                      domain={[0, 100]}
                      stroke="hsl(var(--muted-foreground))"
                      fontSize={12}
                      tickFormatter={(v) => `${v}%`}
                    />
                    <YAxis
                      type="category"
                      dataKey="student"
                      stroke="hsl(var(--muted-foreground))"
                      fontSize={12}
                      width={75}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="percentage" radius={[0, 6, 6, 0]} barSize={24}>
                      {filteredAttendanceRanking.map((_, idx) => (
                        <Cell key={idx} fill={chartColors.emerald[idx % chartColors.emerald.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground">
                  <div className="flex flex-col items-center gap-2">
                    <Trophy className="h-8 w-8 opacity-30" />
                    <p className="text-sm">{t("studentsReport.noAttendanceData")}</p>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Top Students Leaderboard + Lowest Attendance */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Top Students Leaderboard */}
        <motion.div variants={fadeUp} initial="hidden" animate="visible">
          <Card className="rounded-2xl border bg-card/50 backdrop-blur-sm shadow-sm overflow-hidden h-full">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-yellow-500 to-amber-600 flex items-center justify-center shadow-lg shadow-yellow-500/20">
                    <Medal className="h-4 w-4 text-white" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold">{t("studentsReport.topStudents")}</h2>
                    <p className="text-xs text-muted-foreground">{t("studentsReport.topStudentsDesc")}</p>
                  </div>
                </div>
                <Badge variant="outline" className="rounded-full text-xs">{filteredTopStudents.length} {t("studentsReport.students")}</Badge>
              </div>
              {filteredTopStudents.length > 0 ? (
                <div className="space-y-2">
                  {filteredTopStudents.map((student, idx) => (
                    <motion.div
                      key={student.student}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05, duration: 0.3 }}
                      className={cn(
                        "flex items-center gap-3 p-3 rounded-xl transition-all duration-200",
                        idx === 0 ? "bg-gradient-to-r from-yellow-500/10 to-amber-500/5 border border-yellow-200/30" : "hover:bg-muted/30"
                      )}
                    >
                      <div className={cn(
                        "flex items-center justify-center w-8 h-8 rounded-lg text-xs font-bold",
                        idx === 0 ? "bg-yellow-500 text-white" : idx === 1 ? "bg-gray-300 text-gray-700" : idx === 2 ? "bg-amber-700 text-white" : "bg-muted text-muted-foreground"
                      )}>
                        {idx + 1}
                      </div>
                      <Avatar className="h-9 w-9 rounded-xl">
                        <AvatarFallback className="rounded-xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 text-xs font-semibold">
                          {getInitials(student.student)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">{student.student}</p>
                        <p className="text-[11px] text-muted-foreground">{t("studentsReport.averageGrade")}</p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {getMedal(idx)}
                        <Badge variant={idx === 0 ? "default" : "secondary"} className={cn(
                          "rounded-full text-xs px-2.5",
                          idx === 0 && "bg-gradient-to-r from-yellow-500 to-amber-600 border-0"
                        )}>
                          {student.average_grade.toFixed(1)}
                        </Badge>
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="flex items-center justify-center h-40 text-muted-foreground">
                  <div className="flex flex-col items-center gap-2">
                    <Medal className="h-8 w-8 opacity-30" />
                    <p className="text-sm">{t("studentsReport.noTopStudents")}</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Lowest Attendance */}
        <motion.div variants={fadeUp} initial="hidden" animate="visible">
          <Card className="rounded-2xl border bg-card/50 backdrop-blur-sm shadow-sm overflow-hidden h-full">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-red-500 to-rose-600 flex items-center justify-center shadow-lg shadow-red-500/20">
                    <UserX className="h-4 w-4 text-white" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold">{t("studentsReport.lowestAttendance")}</h2>
                    <p className="text-xs text-muted-foreground">{t("studentsReport.lowestAttendanceDesc")}</p>
                  </div>
                </div>
                <Badge variant="outline" className="rounded-full text-xs">{filteredLowestAttendance.length} {t("studentsReport.students")}</Badge>
              </div>
              <div className="h-[300px]">
                {filteredLowestAttendance.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={filteredLowestAttendance} layout="vertical" margin={{ top: 5, right: 30, left: 80, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
                      <XAxis
                        type="number"
                        domain={[0, 100]}
                        stroke="hsl(var(--muted-foreground))"
                        fontSize={12}
                        tickFormatter={(v) => `${v}%`}
                      />
                      <YAxis
                        type="category"
                        dataKey="student"
                        stroke="hsl(var(--muted-foreground))"
                        fontSize={12}
                        width={75}
                      />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar dataKey="percentage" radius={[0, 6, 6, 0]} barSize={24}>
                        {filteredLowestAttendance.map((_, idx) => (
                          <Cell key={idx} fill={chartColors.rose[idx % chartColors.rose.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-full text-muted-foreground">
                    <div className="flex flex-col items-center gap-2">
                      <UserX className="h-8 w-8 opacity-30" />
                      <p className="text-sm">{t("studentsReport.noAttendanceConcerns")}</p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Highest Grades + Homework Completion */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Highest Grades */}
        <motion.div variants={fadeUp} initial="hidden" animate="visible">
          <Card className="rounded-2xl border bg-card/50 backdrop-blur-sm shadow-sm overflow-hidden">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
                    <GraduationCap className="h-4 w-4 text-white" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold">{t("studentsReport.highestGrades")}</h2>
                    <p className="text-xs text-muted-foreground">{t("studentsReport.highestGradesDesc")}</p>
                  </div>
                </div>
                <Badge variant="outline" className="rounded-full text-xs">{filteredHighestGrades.length} {t("studentsReport.students")}</Badge>
              </div>
              <div className="h-[300px]">
                {filteredHighestGrades.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={filteredHighestGrades} layout="vertical" margin={{ top: 5, right: 30, left: 80, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
                      <XAxis
                        type="number"
                        stroke="hsl(var(--muted-foreground))"
                        fontSize={12}
                      />
                      <YAxis
                        type="category"
                        dataKey="student"
                        stroke="hsl(var(--muted-foreground))"
                        fontSize={12}
                        width={75}
                      />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar dataKey="grade" radius={[0, 6, 6, 0]} barSize={24}>
                        {filteredHighestGrades.map((_, idx) => (
                          <Cell key={idx} fill={chartColors.blue[idx % chartColors.blue.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-full text-muted-foreground">
                    <div className="flex flex-col items-center gap-2">
                      <GraduationCap className="h-8 w-8 opacity-30" />
                      <p className="text-sm">{t("studentsReport.noGradeData")}</p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Homework Completion */}
        <motion.div variants={fadeUp} initial="hidden" animate="visible">
          <Card className="rounded-2xl border bg-card/50 backdrop-blur-sm shadow-sm overflow-hidden">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center shadow-lg shadow-purple-500/20">
                    <ClipboardList className="h-4 w-4 text-white" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold">{t("studentsReport.homeworkCompletion")}</h2>
                    <p className="text-xs text-muted-foreground">{t("studentsReport.homeworkCompletionDesc")}</p>
                  </div>
                </div>
                <Badge variant="outline" className="rounded-full text-xs">{filteredHomework.length} {t("studentsReport.students")}</Badge>
              </div>
              {filteredHomework.length > 0 ? (
                <div className="space-y-4">
                  {filteredHomework.map((student, idx) => (
                    <motion.div
                      key={student.student}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05, duration: 0.3 }}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          <Avatar className="h-7 w-7 rounded-lg">
                            <AvatarFallback className="rounded-lg bg-gradient-to-br from-purple-500/20 to-pink-500/20 text-[10px] font-semibold">
                              {getInitials(student.student)}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-sm font-medium truncate">{student.student}</span>
                        </div>
                        <span className="text-sm font-semibold ml-2">{student.completion_rate}%</span>
                      </div>
                      <div className="h-2.5 rounded-full bg-muted overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${student.completion_rate}%` }}
                          transition={{ duration: 0.8, delay: idx * 0.08, ease: [0.25, 0.46, 0.45, 0.94] as const }}
                          className={cn(
                            "h-full rounded-full",
                            student.completion_rate >= 80
                              ? "bg-gradient-to-r from-emerald-500 to-emerald-400"
                              : student.completion_rate >= 50
                                ? "bg-gradient-to-r from-amber-500 to-amber-400"
                                : "bg-gradient-to-r from-red-500 to-rose-400"
                          )}
                        />
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="flex items-center justify-center h-40 text-muted-foreground">
                  <div className="flex flex-col items-center gap-2">
                    <ClipboardList className="h-8 w-8 opacity-30" />
                    <p className="text-sm">{t("studentsReport.noHomeworkData")}</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  )
}
