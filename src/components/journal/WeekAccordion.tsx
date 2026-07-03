import { useState, useCallback, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ChevronDown, ChevronRight, CalendarDays } from "lucide-react"
import { JournalTable } from "./JournalTable"
import type { JournalLessonEntry } from "@/types/journal"

interface Student {
  id: number
  name: string
}

interface WeekData {
  weekStart: string
  weekIndex: number
  lessons: JournalLessonEntry[]
}

interface WeekTotals {
  [weekStart: string]: {
    [studentId: number]: {
      score: number
      att: number
      bonus: number
      exam: number
    }
  }
}

interface WeekAccordionProps {
  weeks: WeekData[]
  students: Student[]
  weekTotals: WeekTotals
  examMaxScore: number
  commentMap: Record<string, string>
  onAttendanceToggle: (lessonId: number, studentId: number, currentStatus: string) => void
  onScoreChange: (lessonId: number, studentId: number, currentGrade: number, newGrade: number) => void
  onBonusChange: (studentId: number, weekStart: string, value: number) => void
  onExamChange: (studentId: number, weekStart: string, value: number) => void
  onCommentSave: (studentId: number, lessonId: number, text: string) => void
}

function formatShortDate(d: string): string {
  const date = new Date(d)
  const day = String(date.getDate()).padStart(2, "0")
  const month = String(date.getMonth() + 1).padStart(2, "0")
  return `${day}.${month}`
}

export function WeekAccordion({
  weeks,
  students,
  weekTotals,
  examMaxScore,
  commentMap,
  onAttendanceToggle,
  onScoreChange,
  onBonusChange,
  onExamChange,
  onCommentSave,
}: WeekAccordionProps) {
  const [expandedWeek, setExpandedWeek] = useState<string | null>(null)

  useEffect(() => {
    if (weeks.length > 0 && !expandedWeek) {
      setExpandedWeek(weeks[weeks.length - 1].weekStart)
    }
  }, [weeks, expandedWeek])

  const toggleWeek = useCallback((key: string) => {
    setExpandedWeek((prev) => (prev === key ? null : key))
  }, [])

  if (weeks.length === 0) return null

  return (
    <div className="space-y-3">
      {weeks.map((week, wi) => {
        const isOpen = expandedWeek === week.weekStart
        return (
          <motion.div
            key={week.weekStart}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: wi * 0.04, duration: 0.3 }}
            className="bg-[#0f172a] border border-slate-800/50 rounded-2xl overflow-hidden shadow-sm"
          >
            <button
              onClick={() => toggleWeek(week.weekStart)}
              className="w-full flex items-center justify-between px-5 py-4 hover:bg-slate-800/30 transition-colors duration-200"
            >
              <div className="flex items-center gap-3">
                <div className="p-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/20">
                  <CalendarDays className="h-3.5 w-3.5 text-cyan-400" />
                </div>
                <span className="text-sm font-semibold text-slate-200">
                  Week {week.weekIndex}
                </span>
                <span className="hidden sm:block text-xs text-slate-500">
                  {formatShortDate(week.lessons[0]?.lesson_date)} — {formatShortDate(week.lessons[week.lessons.length - 1]?.lesson_date)}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-slate-500">
                  {week.lessons.length} lesson{week.lessons.length > 1 ? "s" : ""}
                </span>
                {isOpen ? (
                  <ChevronDown className="h-4 w-4 text-slate-500" />
                ) : (
                  <ChevronRight className="h-4 w-4 text-slate-500" />
                )}
              </div>
            </button>

            <AnimatePresence>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25, ease: [0.25, 0.1, 0.25, 1] }}
                  className="overflow-hidden border-t border-slate-700/50"
                >
                  <div className="p-1">
                    <JournalTable
                      week={week}
                      students={students}
                      weekTotals={weekTotals}
                      examMaxScore={examMaxScore}
                      commentMap={commentMap}
                      onAttendanceToggle={onAttendanceToggle}
                      onScoreChange={onScoreChange}
                      onBonusChange={onBonusChange}
                      onExamChange={onExamChange}
                      onCommentSave={onCommentSave}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )
      })}
    </div>
  )
}
