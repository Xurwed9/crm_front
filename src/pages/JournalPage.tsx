import { useState, useMemo, useCallback, useEffect } from "react"
import { useTranslation } from "react-i18next"
import { useNavigate } from "react-router-dom"
import { motion, AnimatePresence } from "framer-motion"
import {
  BookOpen, ArrowLeft, Plus, ChevronDown, ChevronRight,
  CalendarDays, TrendingUp, Users, ClipboardCheck, Award,
  Search, CheckSquare, Square, MessageSquare, Send,
} from "lucide-react"
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend,
} from "recharts"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import { cn } from "@/utils/cn"
import type { JournalLessonEntry } from "@/types/journal"

const STUDENT_COLORS = [
  "#22c7ff", "#ff6b6b", "#51cf66", "#ffd43b",
  "#cc5de8", "#ff922b", "#20c997", "#f06595",
]

interface Student { id: number; name: string }
interface WeekData { weekStart: string; weekIndex: number; lessons: JournalLessonEntry[] }

function getWeekId(d: Date): string {
  const day = d.getDay()
  const monOffset = day === 0 ? -6 : 1 - day
  const mon = new Date(d)
  mon.setDate(d.getDate() + monOffset)
  return mon.toISOString().split("T")[0]
}

function groupByWeek(lessons: JournalLessonEntry[]): WeekData[] {
  const map = new Map<string, JournalLessonEntry[]>()
  for (const lesson of lessons) {
    const key = getWeekId(new Date(lesson.lesson_date))
    if (!map.has(key)) map.set(key, [])
    map.get(key)!.push(lesson)
  }
  const weeks: WeekData[] = []
  for (const [weekStart, weekLessons] of map) {
    weekLessons.sort((a, b) => a.lesson_date.localeCompare(b.lesson_date))
    weeks.push({ weekStart, weekIndex: 0, lessons: weekLessons })
  }
  weeks.sort((a, b) => a.weekStart.localeCompare(b.weekStart))
  weeks.forEach((w, i) => { w.weekIndex = i + 1 })
  return weeks
}

function formatDate(d: string): string {
  const date = new Date(d)
  return `${String(date.getDate()).padStart(2, "0")}.${String(date.getMonth() + 1).padStart(2, "0")}`
}

function formatDayName(d: string): string {
  return new Date(d).toLocaleDateString("en", { weekday: "short" })
}

function generateMockData(): { students: Student[]; lessons: JournalLessonEntry[] } {
  const now = new Date()
  const students: Student[] = [
    { id: 1, name: "Alice Johnson" }, { id: 2, name: "Bob Smith" },
    { id: 3, name: "Charlie Brown" }, { id: 4, name: "Diana Prince" },
    { id: 5, name: "Eve Wilson" }, { id: 6, name: "Frank Miller" },
  ]
  const lessons: JournalLessonEntry[] = []
  const startDate = new Date(now)
  startDate.setDate(startDate.getDate() - 14)
  startDate.setHours(0, 0, 0, 0)
  const day = startDate.getDay()
  startDate.setDate(startDate.getDate() + (day === 0 ? -6 : 1 - day))

  for (let weekOffset = 0; weekOffset < 3; weekOffset++) {
    for (let dayOffset = 0; dayOffset < 5; dayOffset++) {
      const date = new Date(startDate)
      date.setDate(date.getDate() + weekOffset * 7 + dayOffset)
      if (date > now) continue
      const dateStr = date.toISOString().split("T")[0]
      lessons.push({
        lesson_id: weekOffset * 5 + dayOffset + 1,
        lesson_date: dateStr,
        lesson_number: dayOffset + 1,
        topic: `Lesson ${weekOffset * 5 + dayOffset + 1}`,
        lesson_type: "regular",
        start_time: "10:00",
        end_time: "11:00",
        exam: dayOffset === 4 ? { exam_id: weekOffset + 1, title: `Week ${weekOffset + 1} Exam`, maximum_score: 70, results: {} } : null,
        students: students.map((s) => ({
          student_id: s.id, student_name: s.name,
          attendance: Math.random() > 0.25 ? "present" : "absent",
          attendance_id: null,
          grade: Math.random() > 0.3 ? Math.floor(Math.random() * 5) + 1 : 0,
          grade_id: null,
          exam_score: dayOffset === 4 ? Math.floor(Math.random() * 71) : 0,
          exam_result_id: null,
        })),
      })
    }
  }
  return { students, lessons }
}

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-popover/95 backdrop-blur-sm border border-border rounded-xl px-4 py-3 shadow-2xl">
      <p className="text-sm font-medium text-popover-foreground mb-2">{label}</p>
      {payload.map((entry: any) => (
        <div key={entry.name} className="flex items-center gap-2 text-xs py-0.5">
          <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: entry.color }} />
          <span className="text-muted-foreground">{entry.name}:</span>
          <span className="font-semibold text-popover-foreground">
            {entry.value !== null && entry.value !== undefined ? `${entry.value}%` : "-"}
          </span>
        </div>
      ))}
    </div>
  )
}

function AnimatedCounter({ value, suffix = "" }: { value: number; suffix?: string }) {
  const [display, setDisplay] = useState(0)
  useEffect(() => {
    if (value === display) return
    const duration = 800, steps = 30
    const increment = (value - display) / steps
    let current = display, step = 0
    const timer = setInterval(() => {
      step++
      current += increment
      if (step >= steps) { setDisplay(value); clearInterval(timer) }
      else setDisplay(Math.round(current))
    }, duration / steps)
    return () => clearInterval(timer)
  }, [value])
  return <span>{display}{suffix}</span>
}

export function JournalPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()

  const [mockData] = useState(generateMockData)
  const [localLessons, setLocalLessons] = useState<JournalLessonEntry[]>(mockData.lessons)
  const [searchQuery, setSearchQuery] = useState("")
  const [commentMap, setCommentMap] = useState<Record<string, string>>({})

  const students = mockData.students
  const lessons = localLessons

  const today = useMemo(() => new Date().toISOString().split("T")[0], [])
  const pastLessons = useMemo(() => lessons.filter((l) => l.lesson_date <= today), [lessons, today])
  const weeks = useMemo(() => groupByWeek(pastLessons), [pastLessons])

  const filteredStudents = useMemo(() => {
    if (!searchQuery.trim()) return students
    return students.filter((s) => s.name.toLowerCase().includes(searchQuery.toLowerCase()))
  }, [students, searchQuery])

  const chartData = useMemo(() => {
    if (!lessons.length) return []
    const weekMap = new Map<string, JournalLessonEntry[]>()
    for (const lesson of lessons) {
      if (lesson.lesson_date > today) continue
      const key = getWeekId(new Date(lesson.lesson_date))
      if (!weekMap.has(key)) weekMap.set(key, [])
      weekMap.get(key)!.push(lesson)
    }
    return [...weekMap.keys()].sort().map((wk, i) => {
      const weekLessons = weekMap.get(wk)!
      const point: Record<string, any> = { week: `Week ${i + 1}` }
      for (const s of students) {
        const grades = weekLessons.flatMap((l) => {
          const e = l.students.find((x) => x.student_id === s.id)
          return e && e.grade > 0 ? [e.grade] : []
        })
        point[s.name] = grades.length > 0 ? Math.round((grades.reduce((a, b) => a + b, 0) / grades.length / 5) * 100) : null
      }
      const avgs = students.map((s) => point[s.name] as number | null).filter(Boolean) as number[]
      point["Class Avg"] = avgs.length > 0 ? Math.round(avgs.reduce((a, b) => a + b, 0) / avgs.length) : null
      return point
    })
  }, [lessons, students, today])

  const stats = useMemo(() => {
    let presentToday = 0, totalScores = 0, scoreCount = 0, totalAtt = 0, totalCount = 0
    for (const lesson of lessons) {
      for (const entry of lesson.students) {
        if (entry.attendance === "present") totalAtt++
        totalCount++
        if (entry.grade > 0) { totalScores += entry.grade; scoreCount++ }
      }
    }
    const todayL = lessons.filter((l) => l.lesson_date === today)
    for (const lesson of todayL) {
      for (const entry of lesson.students) {
        if (entry.attendance === "present") presentToday++
      }
    }
    return {
      totalStudents: students.length,
      presentToday,
      avgScore: scoreCount > 0 ? (totalScores / scoreCount / 5) * 100 : 0,
      attendancePct: totalCount > 0 ? (totalAtt / totalCount) * 100 : 0,
    }
  }, [students, lessons, today])

  const handleAttendanceToggle = useCallback((lessonId: number, studentId: number, status: string) => {
    setLocalLessons((prev) => prev.map((l) =>
      l.lesson_id !== lessonId ? l : { ...l, students: l.students.map((s) => s.student_id === studentId ? { ...s, attendance: status } : s) }
    ))
  }, [])

  const handleScoreChange = useCallback((lessonId: number, studentId: number, grade: number) => {
    setLocalLessons((prev) => prev.map((l) =>
      l.lesson_id !== lessonId ? l : { ...l, students: l.students.map((s) => s.student_id === studentId ? { ...s, grade } : s) }
    ))
  }, [])

  const handleCommentSave = useCallback((studentId: number, lessonId: number, text: string) => {
    setCommentMap((prev) => ({ ...prev, [`${studentId}-${lessonId}`]: text }))
  }, [])

  const handleAddWeek = useCallback(() => {
    const last = localLessons[localLessons.length - 1]
    const d = last ? new Date(last.lesson_date) : new Date()
    d.setDate(d.getDate() + 3)
    const newLessons: JournalLessonEntry[] = Array.from({ length: 5 }, (_, i) => {
      const date = new Date(d)
      date.setDate(date.getDate() + i)
      return {
        lesson_id: localLessons.length + i + 1,
        lesson_date: date.toISOString().split("T")[0],
        lesson_number: i + 1,
        topic: `Lesson ${localLessons.length + i + 1}`,
        lesson_type: "regular",
        start_time: "10:00",
        end_time: "11:00",
        exam: null,
        students: students.map((s) => ({
          student_id: s.id, student_name: s.name,
          attendance: "absent", attendance_id: null,
          grade: 0, grade_id: null, exam_score: 0, exam_result_id: null,
        })),
      }
    })
    setLocalLessons((prev) => [...prev, ...newLessons])
  }, [localLessons, students])

  const statCards = [
    { label: "Total Students", value: stats.totalStudents, suffix: "", icon: Users },
    { label: "Present Today", value: stats.presentToday, suffix: "", icon: ClipboardCheck },
    { label: "Average Score", value: Math.round(stats.avgScore), suffix: "%", icon: TrendingUp },
    { label: "Attendance", value: Math.round(stats.attendancePct), suffix: "%", icon: Award },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="p-2 rounded-xl bg-muted border border-border text-muted-foreground hover:text-foreground transition-all duration-200"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-primary/20 to-cyan-500/20 border border-primary/20">
            <BookOpen className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground">{t("journal.title")}</h1>
            <p className="text-sm text-muted-foreground">{t("journal.stats.avgGrade")}</p>
          </div>
        </div>
        <button
          onClick={handleAddWeek}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-primary rounded-xl hover:bg-primary/90 transition-all duration-200 shadow-lg shadow-primary/20"
        >
          <Plus className="h-4 w-4" />
          Add Week
        </button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06, duration: 0.35 }}
            className="bg-card border border-border rounded-2xl p-5"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 rounded-xl bg-muted border border-border">
                <card.icon className="h-4 w-4 text-primary" />
              </div>
              <span className="text-2xl font-bold text-card-foreground tabular-nums">
                <AnimatedCounter value={card.value} suffix={card.suffix} />
              </span>
            </div>
            <p className="text-sm text-muted-foreground">{card.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Search */}
      <div className="bg-card border border-border rounded-2xl p-4 sm:p-5">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search students..."
            className="w-full h-10 pl-10 pr-4 rounded-xl bg-muted border border-input text-sm text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/30 transition-all duration-200"
          />
        </div>
      </div>

      {/* Chart */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-card border border-border rounded-2xl p-5 sm:p-6"
      >
        <div className="flex items-center gap-2.5 mb-5">
          <div className="p-2 rounded-xl bg-muted border border-border">
            <TrendingUp className="h-4 w-4 text-cyan-500" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-card-foreground">Performance Analytics</h3>
            <p className="text-[11px] text-muted-foreground">Weekly average score progression</p>
          </div>
        </div>
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height={330}>
            <LineChart data={chartData} margin={{ top: 8, right: 8, bottom: 0, left: -10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
              <XAxis dataKey="week" tick={{ fill: "var(--color-muted-foreground)", fontSize: 12 }} stroke="var(--color-border)" tickLine={false} axisLine={false} />
              <YAxis domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} tick={{ fill: "var(--color-muted-foreground)", fontSize: 12 }} stroke="var(--color-border)" tickLine={false} axisLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: "11px", color: "var(--color-muted-foreground)", paddingTop: "12px" }} iconType="circle" iconSize={8} />
              {students.map((s, i) => (
                <Line key={s.name} type="monotone" dataKey={s.name} name={s.name} stroke={STUDENT_COLORS[i % STUDENT_COLORS.length]}
                  strokeWidth={2} dot={{ r: 3, fill: STUDENT_COLORS[i % STUDENT_COLORS.length], strokeWidth: 0 }}
                  activeDot={{ r: 5, fill: STUDENT_COLORS[i % STUDENT_COLORS.length], stroke: "var(--color-card)", strokeWidth: 2 }} connectNulls={false} />
              ))}
              <Line type="monotone" dataKey="Class Avg" name="Class Avg" stroke="#64748b" strokeWidth={2} strokeDasharray="5 5"
                dot={{ r: 2, fill: "#64748b", strokeWidth: 0 }}
                activeDot={{ r: 4, fill: "#64748b", stroke: "var(--color-card)", strokeWidth: 2 }} connectNulls={false} />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex items-center justify-center h-[330px] text-sm text-muted-foreground">No data available</div>
        )}
      </motion.div>

      {/* Weeks */}
      {filteredStudents.length > 0 && weeks.length > 0 ? (
        <div className="space-y-3">
          {weeks.map((week, wi) => (
            <WeekBlock key={week.weekStart} week={week} students={filteredStudents}
              commentMap={commentMap} onAttendanceToggle={handleAttendanceToggle}
              onScoreChange={handleScoreChange} onCommentSave={handleCommentSave} defaultOpen={wi === 0} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-24 px-6">
          <div className="relative mb-6">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-blue-500/20 rounded-full blur-3xl" />
            <div className="relative bg-card border border-border rounded-full p-5">
              <BookOpen className="h-12 w-12 text-muted-foreground" />
            </div>
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-1">No journal data</h3>
          <p className="text-sm text-muted-foreground mb-6 text-center max-w-sm">There are no lessons or students in this period yet.</p>
        </div>
      )}
    </div>
  )
}

function WeekBlock({ week, students, commentMap, onAttendanceToggle, onScoreChange, onCommentSave, defaultOpen }: {
  week: WeekData; students: Student[]; commentMap: Record<string, string>
  onAttendanceToggle: (lessonId: number, studentId: number, status: string) => void
  onScoreChange: (lessonId: number, studentId: number, grade: number) => void
  onCommentSave: (studentId: number, lessonId: number, text: string) => void
  defaultOpen: boolean
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen)

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card border border-border rounded-2xl overflow-hidden"
    >
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-5 py-4 hover:bg-muted/50 transition-colors duration-200"
      >
        <div className="flex items-center gap-3">
          <div className="p-1.5 rounded-lg bg-primary/10 border border-primary/20">
            <CalendarDays className="h-3.5 w-3.5 text-primary" />
          </div>
          <span className="text-sm font-semibold text-foreground">Week {week.weekIndex}</span>
          <span className="hidden sm:block text-xs text-muted-foreground">
            {formatDate(week.lessons[0]?.lesson_date)} — {formatDate(week.lessons[week.lessons.length - 1]?.lesson_date)}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-muted-foreground">
            {week.lessons.length} lesson{week.lessons.length > 1 ? "s" : ""}
          </span>
          {isOpen ? <ChevronDown className="h-4 w-4 text-muted-foreground" /> : <ChevronRight className="h-4 w-4 text-muted-foreground" />}
        </div>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.25, 0.1, 0.25, 1] }}
            className="overflow-hidden border-t border-border"
          >
            <div className="p-1">
              <JournalTable week={week} students={students} commentMap={commentMap}
                onAttendanceToggle={onAttendanceToggle} onScoreChange={onScoreChange} onCommentSave={onCommentSave} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

function JournalTable({ week, students, commentMap, onAttendanceToggle, onScoreChange, onCommentSave }: {
  week: WeekData; students: Student[]; commentMap: Record<string, string>
  onAttendanceToggle: (lessonId: number, studentId: number, status: string) => void
  onScoreChange: (lessonId: number, studentId: number, grade: number) => void
  onCommentSave: (studentId: number, lessonId: number, text: string) => void
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[900px]">
        <thead>
          <tr className="bg-muted">
            <th className="sticky left-0 z-20 text-left px-3 py-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider bg-muted w-8">#</th>
            <th className="sticky left-8 z-20 text-left px-3 py-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider bg-muted min-w-[160px]">Students</th>
            {week.lessons.map((l) => (
              <th key={l.lesson_id} className="text-center px-2 py-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider min-w-[80px]">
                <span className="block">{formatDate(l.lesson_date)}</span>
                <span className="block text-[10px] text-muted-foreground/70 font-normal mt-0.5">{formatDayName(l.lesson_date)}</span>
              </th>
            ))}
            <th colSpan={4} className="text-center px-3 py-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider min-w-[200px] bg-muted border-l border-border">
              END OF WEEK
            </th>
          </tr>
          <tr className="bg-muted/50">
            <th className="sticky left-0 z-20 bg-muted/50" />
            <th className="sticky left-8 z-20 bg-muted/50" />
            {week.lessons.map((l) => (
              <th key={l.lesson_id} className="text-center px-1.5 py-1.5 text-[10px] text-muted-foreground bg-muted/50">Att / Score / Note</th>
            ))}
            <th className="text-center px-2 py-1.5 text-[10px] font-semibold text-muted-foreground bg-muted/50 border-l border-border">Att</th>
            <th className="text-center px-2 py-1.5 text-[10px] font-semibold text-muted-foreground bg-muted/50">Score</th>
            <th className="text-center px-2 py-1.5 text-[10px] font-semibold text-muted-foreground bg-muted/50">Exam</th>
            <th className="text-center px-2 py-1.5 text-[10px] font-semibold text-muted-foreground bg-muted/50">Overall</th>
          </tr>
        </thead>
        <tbody>
          {students.map((student, idx) => {
            let totalAtt = 0, totalScore = 0, totalExam = 0
            for (const lesson of week.lessons) {
              const entry = lesson.students.find((e) => e.student_id === student.id)
              if (entry?.attendance === "present") totalAtt++
              totalScore += entry?.grade || 0
              totalExam += entry?.exam_score || 0
            }
            return (
              <tr key={student.id} className={cn("group border-t border-border transition-colors hover:bg-muted/30", idx % 2 === 0 ? "bg-card" : "bg-muted/20")}>
                <td className="sticky left-0 z-10 px-3 py-2.5 text-xs text-muted-foreground text-center bg-card w-8">{idx + 1}</td>
                <td className="sticky left-8 z-10 px-3 py-2.5 bg-card">
                  <div className="flex items-center gap-2.5">
                    <div className="h-7 w-7 rounded-lg flex items-center justify-center text-[10px] font-bold shrink-0"
                      style={{ backgroundColor: `${STUDENT_COLORS[idx % STUDENT_COLORS.length]}18`, color: STUDENT_COLORS[idx % STUDENT_COLORS.length] }}>
                      {student.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)}
                    </div>
                    <span className="text-sm font-medium text-foreground truncate max-w-[130px]">{student.name}</span>
                  </div>
                </td>

                {week.lessons.map((lesson) => {
                  const entry = lesson.students.find((e) => e.student_id === student.id)
                  const grade = entry?.grade || 0
                  const ck = `${student.id}-${lesson.lesson_id}`
                  return (
                    <td key={ck} className="px-1.5 py-2 text-center">
                      <div className="flex flex-col items-center gap-1.5">
                        <div className="flex items-center gap-0.5">
                          <button
                            onClick={() => onAttendanceToggle(lesson.lesson_id, student.id, entry?.attendance === "present" ? "absent" : "present")}
                            className={`transition-all hover:scale-110 active:scale-95 ${entry?.attendance === "present" ? "text-primary" : "text-muted-foreground/30"}`}>
                            {entry?.attendance === "present" ? <CheckSquare className="h-4 w-4" /> : <Square className="h-4 w-4" />}
                          </button>
                          <CommentBtn commentKey={ck} commentMap={commentMap} onSave={(t) => onCommentSave(student.id, lesson.lesson_id, t)} />
                        </div>
                        <Select value={grade >= 1 ? String(grade) : "0"}
                          onValueChange={(v) => onScoreChange(lesson.lesson_id, student.id, Number(v))}>
                          <SelectTrigger className={cn("h-7 w-14 rounded border text-[11px] font-bold text-center px-1 [&>svg]:hidden",
                            grade >= 1 ? "bg-primary/10 border-primary/30 text-primary" : "bg-muted border-input text-muted-foreground")}>
                            <SelectValue>{grade >= 1 ? grade : "-"}</SelectValue>
                          </SelectTrigger>
                          <SelectContent className="bg-popover border-border text-popover-foreground min-w-[64px]">
                            <SelectItem value="0" className="text-muted-foreground">-</SelectItem>
                            {[1, 2, 3, 4, 5].map((v) => (
                              <SelectItem key={v} value={String(v)}>
                                <span className={v >= 4 ? "text-emerald-500" : v === 3 ? "text-amber-500" : v === 2 ? "text-orange-500" : "text-rose-500"}>{v}</span>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </td>
                  )
                })}

                <td className="px-3 py-2.5 text-center border-l border-border"><span className="text-xs font-semibold text-foreground">{totalAtt}</span></td>
                <td className="px-3 py-2.5 text-center"><span className="text-xs font-semibold text-foreground">{totalScore}</span></td>
                <td className="px-3 py-2.5 text-center"><span className="text-xs font-semibold text-purple-500">{totalExam > 0 ? totalExam : "-"}</span></td>
                <td className="px-3 py-2.5 text-center">
                  <span className="inline-flex items-center justify-center h-7 w-7 rounded-full bg-rose-500/15 text-xs font-extrabold text-rose-500">
                    {totalScore + totalExam}
                  </span>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function CommentBtn({ commentKey, commentMap, onSave }: {
  commentKey: string; commentMap: Record<string, string>; onSave: (text: string) => void
}) {
  const [open, setOpen] = useState(false)
  const [text, setText] = useState("")
  useEffect(() => { setText(commentMap[commentKey] || "") }, [commentMap, commentKey])

  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)}
        className={`transition-all hover:scale-110 active:scale-95 ${commentMap[commentKey] ? "text-primary" : "text-muted-foreground/30 hover:text-muted-foreground"}`}>
        <MessageSquare className="h-3 w-3" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 z-50 w-64 p-4 bg-popover border border-border rounded-xl shadow-2xl">
            <div className="space-y-3">
              <p className="text-xs font-medium text-muted-foreground">Comment</p>
              <textarea value={text} onChange={(e) => setText(e.target.value)}
                placeholder="Add notes about this student..." rows={3}
                className="w-full rounded-xl bg-muted border border-input text-sm text-foreground placeholder-muted-foreground p-3 focus:outline-none focus:ring-2 focus:ring-ring/30 resize-none" />
              <div className="flex justify-end gap-2">
                <button onClick={() => setOpen(false)} className="px-3 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors">Cancel</button>
                <button onClick={() => { onSave(text.trim()); setOpen(false) }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-primary rounded-lg hover:bg-primary/90 transition-colors">
                  <Send className="h-3 w-3" /> Save
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
