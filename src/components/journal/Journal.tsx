import { useState, useMemo, useCallback, useEffect } from "react"
import { motion } from "framer-motion"
import { Loader2, ArrowLeft } from "lucide-react"
import { StatisticsCards } from "./StatisticsCards"
import { PerformanceChart } from "./PerformanceChart"
import { Filters } from "./Filters"
import { WeekAccordion } from "./WeekAccordion"
import { EmptyState, ErrorState } from "./EmptyState"
import { StatsSkeleton, ChartSkeleton, TableSkeleton } from "./LoadingSkeleton"
import type { JournalLessonEntry } from "@/types/journal"
import type { ChartDataPoint } from "./PerformanceChart"

interface Student {
  id: number
  name: string
}

interface WeekData {
  weekStart: string
  weekIndex: number
  lessons: JournalLessonEntry[]
}

interface FilterOption {
  value: string
  label: string
}

interface JournalProps {
  students: Student[]
  lessons: JournalLessonEntry[]
  groups?: FilterOption[]
  courses?: FilterOption[]
  teachers?: FilterOption[]
  isSaving?: boolean
  isLoading?: boolean
  isError?: boolean
  onAttendanceToggle?: (lessonId: number, studentId: number, currentStatus: string) => void
  onScoreChange?: (lessonId: number, studentId: number, currentGrade: number, newGrade: number) => void
  onRefresh?: () => void
  onExport?: () => void
  onBack?: () => void
  examMaxScore?: number
}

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

export function Journal({
  students,
  lessons,
  groups = [],
  courses = [],
  teachers = [],
  isSaving = false,
  isLoading = false,
  isError = false,
  onAttendanceToggle,
  onScoreChange,
  onRefresh,
  onExport,
  onBack,
  examMaxScore = 70,
}: JournalProps) {
  const [bonusMap, setBonusMap] = useState<Record<string, number>>({})
  const [examMap, setExamMap] = useState<Record<string, number>>({})
  const [commentMap, setCommentMap] = useState<Record<string, string>>({})
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedGroup, setSelectedGroup] = useState("")
  const [selectedCourse, setSelectedCourse] = useState("")
  const [selectedTeacher, setSelectedTeacher] = useState("")

  const today = useMemo(() => new Date().toISOString().split("T")[0], [])

  const pastLessons = useMemo(
    () => lessons.filter((l) => l.lesson_date <= today),
    [lessons, today],
  )

  const weeks = useMemo(() => groupByWeek(pastLessons), [pastLessons])

  const examKey = (studentId: number, weekStart: string) => `${studentId}-${weekStart}`

  const [weekTotals, setWeekTotals] = useState<
    Record<string, Record<number, { score: number; att: number; bonus: number; exam: number }>>
  >({})

  useEffect(() => {
    const totals: Record<string, Record<number, { score: number; att: number; bonus: number; exam: number }>> = {}
    for (const week of weeks) {
      const wkTotals: Record<number, { score: number; att: number; bonus: number; exam: number }> = {}
      for (const student of students) {
        let score = 0
        let att = 0
        for (const lesson of week.lessons) {
          const entry = lesson.students.find((e) => e.student_id === student.id)
          if (entry?.attendance === "present") att++
          score += entry?.grade || 0
        }
        const bonusKey = `${student.id}-${week.weekStart}`
        const bonus = bonusMap[bonusKey] ?? 0
        const examEntry = week.lessons.find((l) => l.exam)
        const exam = examMap[examKey(student.id, week.weekStart)] ??
          (examEntry
            ? examEntry.students.find((e) => e.student_id === student.id)?.exam_score || 0
            : 0)
        wkTotals[student.id] = { score, att, bonus, exam }
      }
      totals[week.weekStart] = wkTotals
    }
    setWeekTotals(totals)
  }, [weeks, students, bonusMap, examMap])

  const chartData = useMemo(() => {
    if (!lessons.length) return [] as ChartDataPoint[]
    const weekMap = new Map<string, JournalLessonEntry[]>()
    for (const lesson of lessons) {
      if (lesson.lesson_date > today) continue
      const key = getWeekId(new Date(lesson.lesson_date))
      if (!weekMap.has(key)) weekMap.set(key, [])
      weekMap.get(key)!.push(lesson)
    }
    const weekKeys = [...weekMap.keys()].sort()
    return weekKeys.map((wk, i) => {
      const weekLessons = weekMap.get(wk)!
      const point: ChartDataPoint = { week: `Week ${i + 1}` }
      for (const s of students) {
        const grades: number[] = []
        for (const lesson of weekLessons) {
          const entry = lesson.students.find((e) => e.student_id === s.id)
          if (entry && entry.grade > 0) grades.push(entry.grade)
        }
        const avg = grades.length > 0
          ? grades.reduce((a, b) => a + b, 0) / grades.length
          : 0
        point[s.name] = avg > 0 ? Math.round((avg / 5) * 100) : null
      }
      const allAvgs = students
        .map((s) => point[s.name] as number | null)
        .filter((v) => v !== null) as number[]
      point["Class Avg"] =
        allAvgs.length > 0
          ? Math.round(allAvgs.reduce((a, b) => a + b, 0) / allAvgs.length)
          : null
      return point
    })
  }, [lessons, students, today])

  const stats = useMemo(() => {
    const totalStudents = students.length
    const todayLessons = lessons.filter((l) => l.lesson_date === today)
    let presentToday = 0
    let totalScores = 0
    let scoreCount = 0
    let totalAtt = 0
    let totalLessonsCount = 0

    for (const lesson of lessons) {
      for (const entry of lesson.students) {
        if (entry.attendance === "present") totalAtt++
        totalLessonsCount++
        if (entry.grade > 0) {
          totalScores += entry.grade
          scoreCount++
        }
      }
    }

    if (todayLessons.length > 0) {
      for (const lesson of todayLessons) {
        for (const entry of lesson.students) {
          if (entry.attendance === "present") presentToday++
        }
      }
    }

    const avgScore = scoreCount > 0 ? (totalScores / scoreCount / 5) * 100 : 0
    const attendancePct = totalLessonsCount > 0
      ? (totalAtt / totalLessonsCount) * 100
      : 0

    return { totalStudents, presentToday, avgScore, attendancePct }
  }, [students, lessons, today])

  const filteredStudents = useMemo(() => {
    if (!searchQuery.trim()) return students
    const q = searchQuery.toLowerCase()
    return students.filter((s) => s.name.toLowerCase().includes(q))
  }, [students, searchQuery])

  const handleAttendanceToggle = useCallback(
    (lessonId: number, studentId: number, currentStatus: string) => {
      onAttendanceToggle?.(lessonId, studentId, currentStatus)
    },
    [onAttendanceToggle],
  )

  const handleScoreChange = useCallback(
    (lessonId: number, studentId: number, currentGrade: number, newGrade: number) => {
      if (newGrade === currentGrade) return
      onScoreChange?.(lessonId, studentId, currentGrade, newGrade)
    },
    [onScoreChange],
  )

  const handleBonusChange = useCallback(
    (studentId: number, weekStart: string, value: number) => {
      setBonusMap((prev) => ({
        ...prev,
        [`${studentId}-${weekStart}`]: value,
      }))
    },
    [],
  )

  const handleExamChange = useCallback(
    (studentId: number, weekStart: string, value: number) => {
      setExamMap((prev) => ({
        ...prev,
        [examKey(studentId, weekStart)]: value,
      }))
    },
    [],
  )

  const handleCommentSave = useCallback(
    (studentId: number, lessonId: number, text: string) => {
      setCommentMap((prev) => ({
        ...prev,
        [`${studentId}-${lessonId}`]: text,
      }))
    },
    [],
  )

  if (isLoading) {
    return (
      <div className="space-y-6">
        <StatsSkeleton />
        <ChartSkeleton />
        <TableSkeleton />
      </div>
    )
  }

  if (isError) {
    return <ErrorState onRetry={onRefresh} />
  }

  if (!students.length && !lessons.length) {
    return <EmptyState onAction={onRefresh} />
  }

  return (
    <div className="space-y-6">
      {onBack && (
        <motion.button
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-200 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Dashboard
        </motion.button>
      )}

      <StatisticsCards stats={stats} />

      <Filters
        groups={groups}
        courses={courses}
        teachers={teachers}
        selectedGroup={selectedGroup}
        selectedCourse={selectedCourse}
        selectedTeacher={selectedTeacher}
        searchQuery={searchQuery}
        onGroupChange={setSelectedGroup}
        onCourseChange={setSelectedCourse}
        onTeacherChange={setSelectedTeacher}
        onSearchChange={setSearchQuery}
        onRefresh={onRefresh || (() => {})}
        onExport={onExport || (() => {})}
      />

      <PerformanceChart
        data={chartData}
        studentNames={students.map((s) => s.name)}
      />

      {isSaving && (
        <div className="flex items-center gap-1.5 text-xs text-cyan-400 bg-cyan-500/10 px-3 py-1.5 rounded-lg w-fit">
          <Loader2 className="h-3 w-3 animate-spin" />
          Saving...
        </div>
      )}

      {filteredStudents.length > 0 && weeks.length > 0 ? (
        <WeekAccordion
          weeks={weeks}
          students={filteredStudents}
          weekTotals={weekTotals}
          examMaxScore={examMaxScore}
          commentMap={commentMap}
          onAttendanceToggle={handleAttendanceToggle}
          onScoreChange={handleScoreChange}
          onBonusChange={handleBonusChange}
          onExamChange={handleExamChange}
          onCommentSave={handleCommentSave}
        />
      ) : (
        <EmptyState onAction={onRefresh} />
      )}
    </div>
  )
}
