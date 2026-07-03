import { useState } from "react"
import { User, MessageSquare, Send } from "lucide-react"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { AttendanceCell } from "./AttendanceCell"
import { ScoreCell } from "./ScoreCell"
import { SummaryCell } from "./SummaryCell"
import type { JournalLessonEntry } from "@/types/journal"

const STUDENT_COLORS = [
  "#22c7ff", "#ff6b6b", "#51cf66", "#ffd43b",
  "#cc5de8", "#ff922b", "#20c997", "#f06595",
]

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

interface JournalTableProps {
  week: WeekData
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

function formatDay(d: string): string {
  const date = new Date(d)
  return date.toLocaleDateString("default", { weekday: "short", day: "numeric" })
}

function formatShortDate(d: string): string {
  const date = new Date(d)
  const day = String(date.getDate()).padStart(2, "0")
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const year = date.getFullYear()
  return `${day}.${month}.${year}`
}

function NoteButton({
  commentKey,
  commentMap,
  onCommentSave,
  studentId,
  lessonId,
}: {
  commentKey: string
  commentMap: Record<string, string>
  onCommentSave: (studentId: number, lessonId: number, text: string) => void
  studentId: number
  lessonId: number
}) {
  const [open, setOpen] = useState(false)
  const [text, setText] = useState(commentMap[commentKey] || "")

  const handleSave = () => {
    onCommentSave(studentId, lessonId, text.trim())
    setOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          className={`transition-all hover:scale-110 active:scale-95 ${
            commentMap[commentKey]
              ? "text-cyan-400"
              : "text-slate-700 hover:text-slate-400"
          }`}
        >
          <MessageSquare className="h-3 w-3" />
        </button>
      </PopoverTrigger>
      <PopoverContent side="left" className="w-64 p-4 bg-[#0f172a] border-slate-700/50">
        <div className="space-y-3">
          <p className="text-xs font-medium text-slate-400">Comment</p>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Add notes about this student..."
            rows={3}
            className="w-full rounded-xl bg-slate-800/50 border border-slate-700/50 text-sm text-slate-200 placeholder-slate-500 p-3 focus:outline-none focus:ring-2 focus:ring-cyan-500/30 resize-none"
          />
          <div className="flex justify-end">
            <button
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-cyan-600 rounded-lg hover:bg-cyan-500 transition-colors"
            >
              <Send className="h-3 w-3" />
              Save
            </button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}

export function JournalTable({
  week,
  students,
  weekTotals,
  examMaxScore,
  commentMap,
  onAttendanceToggle,
  onScoreChange,
  onBonusChange,
  onExamChange,
  onCommentSave,
}: JournalTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[900px]">
        <thead>
          <tr className="bg-slate-800/80">
            <th className="sticky left-0 z-20 text-left px-3 py-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider bg-slate-800/80 w-8">
              #
            </th>
            <th className="sticky left-8 z-20 text-left px-3 py-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider bg-slate-800/80 min-w-[160px]">
              <div className="flex items-center gap-2">
                <User className="h-3.5 w-3.5" />
                Students
              </div>
            </th>
            {week.lessons.map((lesson) => (
              <th
                key={lesson.lesson_id}
                className="text-center px-2 py-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider min-w-[80px]"
              >
                <span className="block">{formatShortDate(lesson.lesson_date)}</span>
                <span className="block text-[10px] text-slate-500 font-normal mt-0.5">
                  {formatDay(lesson.lesson_date)}
                </span>
              </th>
            ))}
            <th
              colSpan={5}
              className="text-center px-3 py-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider min-w-[260px] bg-slate-800/80 border-l border-slate-700/50"
            >
              END OF WEEK
            </th>
          </tr>
          <tr className="bg-slate-800/60">
            <th className="sticky left-0 z-20 bg-slate-800/60" />
            <th className="sticky left-8 z-20 bg-slate-800/60" />
            {week.lessons.map((lesson) => (
              <th
                key={lesson.lesson_id}
                className="text-center px-1.5 py-1.5 text-[10px] text-slate-500 bg-slate-800/60"
              >
                Att / Score / Note
              </th>
            ))}
            <th className="text-center px-2 py-1.5 text-[10px] font-semibold text-slate-500 bg-slate-800/60 border-l border-slate-700/50">
              Att
            </th>
            <th className="text-center px-2 py-1.5 text-[10px] font-semibold text-slate-500 bg-slate-800/60">
              Bonus
            </th>
            <th className="text-center px-2 py-1.5 text-[10px] font-semibold text-slate-500 bg-slate-800/60">
              Exam
            </th>
            <th className="text-center px-2 py-1.5 text-[10px] font-semibold text-slate-500 bg-slate-800/60">
              Score
            </th>
            <th className="text-center px-2 py-1.5 text-[10px] font-semibold text-slate-500 bg-slate-800/60">
              Overall
            </th>
          </tr>
        </thead>
        <tbody>
          {students.map((student, idx) => {
            const wkTotal = weekTotals[week.weekStart]?.[student.id] ?? {
              score: 0, att: 0, bonus: 0, exam: 0,
            }

            return (
              <tr
                key={student.id}
                className={`group border-t border-slate-800/30 transition-colors hover:bg-slate-700/20 ${
                  idx % 2 === 0 ? "bg-slate-800/40" : "bg-slate-800/20"
                }`}
              >
                <td className="sticky left-0 z-10 px-3 py-2.5 text-xs text-slate-500 text-center bg-[#0f172a] w-8">
                  {idx + 1}
                </td>

                <td className="sticky left-8 z-10 px-3 py-2.5 bg-[#0f172a]">
                  <div className="flex items-center gap-2.5">
                    <div
                      className="h-7 w-7 rounded-lg flex items-center justify-center text-[10px] font-bold shrink-0"
                      style={{
                        backgroundColor: `${STUDENT_COLORS[idx % STUDENT_COLORS.length]}18`,
                        color: STUDENT_COLORS[idx % STUDENT_COLORS.length],
                      }}
                    >
                      {student.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                        .toUpperCase()
                        .slice(0, 2)}
                    </div>
                    <span className="text-sm font-medium text-slate-200 truncate max-w-[130px]">
                      {student.name}
                    </span>
                  </div>
                </td>

                {week.lessons.map((lesson) => {
                  const entry = lesson.students.find(
                    (e) => e.student_id === student.id,
                  )
                  const grade = entry?.grade || 0
                  const commentKey = `${student.id}-${lesson.lesson_id}`

                  return (
                    <td
                      key={commentKey}
                      className="px-1.5 py-2 text-center"
                    >
                      <div className="flex flex-col items-center gap-1.5">
                        <div className="flex items-center gap-0.5">
                          <AttendanceCell
                            value={entry?.attendance || "absent"}
                            onChange={(status) =>
                              onAttendanceToggle(lesson.lesson_id, student.id, status)
                            }
                          />
                          <NoteButton
                            commentKey={commentKey}
                            commentMap={commentMap}
                            onCommentSave={onCommentSave}
                            studentId={student.id}
                            lessonId={lesson.lesson_id}
                          />
                        </div>
                        <ScoreCell
                          value={grade}
                          onChange={(newGrade) =>
                            onScoreChange(lesson.lesson_id, student.id, grade, newGrade)
                          }
                        />
                      </div>
                    </td>
                  )
                })}

                <SummaryCell
                  data={wkTotal}
                  examMaxScore={examMaxScore}
                  onBonusChange={(v) => onBonusChange(student.id, week.weekStart, v)}
                  onExamChange={(v) => onExamChange(student.id, week.weekStart, v)}
                />
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
