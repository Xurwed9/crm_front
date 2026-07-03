import { useState } from "react"
import { motion } from "framer-motion"
import { Clock, Users, Eye } from "lucide-react"
import { useThemeStore } from "@/store/themeStore"
import type { Lesson } from "@/types/lesson"

const COURSE_PALETTE = [
  {
    border: "border-l-orange-500",
    badge: "bg-orange-500/20 text-orange-400",
    glow: "shadow-orange-500/20",
  },
  {
    border: "border-l-cyan-500",
    badge: "bg-cyan-500/20 text-cyan-400",
    glow: "shadow-cyan-500/20",
  },
  {
    border: "border-l-blue-500",
    badge: "bg-blue-500/20 text-blue-400",
    glow: "shadow-blue-500/20",
  },
  {
    border: "border-l-yellow-500",
    badge: "bg-yellow-500/20 text-yellow-400",
    glow: "shadow-yellow-500/20",
  },
]

const colorMap = new Map<string, number>()
let colorIdx = 0

export function getColorForCourse(course: string) {
  if (!colorMap.has(course)) {
    colorMap.set(course, colorIdx % COURSE_PALETTE.length)
    colorIdx++
  }
  return COURSE_PALETTE[colorMap.get(course) || 0]
}

export function resetColorMap() {
  colorMap.clear()
  colorIdx = 0
}

function formatTime(timeStr: string): string {
  return timeStr.slice(0, 5)
}

function parseTimeToMinutes(timeStr: string): number {
  const [h, m] = timeStr.split(":").map(Number)
  return h * 60 + (m || 0)
}

const BASE_HOUR = 8
const HOUR_HEIGHT = 80
const TOTAL_HOURS = 12

interface TimetableCardProps {
  lesson: Lesson
  containerRef?: React.RefObject<HTMLDivElement | null>
}

export function TimetableCard({ lesson }: TimetableCardProps) {
  const [hovered, setHovered] = useState(false)
  const isDark = useThemeStore((s) => s.theme) === "dark"
  const palette = getColorForCourse(lesson.course)

  const startMin = parseTimeToMinutes(lesson.start_time)
  const endMin = parseTimeToMinutes(lesson.end_time) || startMin + 90

  const top = ((startMin - BASE_HOUR * 60) / 60) * HOUR_HEIGHT
  const height = Math.max(((endMin - startMin) / 60) * HOUR_HEIGHT, 60)

  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
      className={`absolute left-2 right-2 rounded-xl border-l-[5px] ${palette.border} cursor-pointer overflow-hidden transition-all duration-300 z-[5]
        ${isDark
          ? "bg-gradient-to-br from-[#1e293b] to-[#1a2332]"
          : "bg-gradient-to-br from-white to-slate-50"
        }
        hover:z-20`}
      style={{ top: `${top}px`, height: `${height}px`, minHeight: "fit-content" }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      whileHover={{ scale: 1.02, transition: { duration: 0.2 } }}
    >
      <div
        className={`relative h-full rounded-xl p-3 flex flex-col justify-between transition-shadow duration-300
          ${isDark
            ? "hover:shadow-2xl hover:shadow-black/40"
            : "hover:shadow-2xl hover:shadow-slate-300/60"
          }`}
      >
        <div className="min-w-0 space-y-1">
          <div className="flex items-start justify-between gap-2">
            <p className={`text-sm font-bold leading-tight truncate ${isDark ? "text-white" : "text-slate-800"}`}>
              {lesson.course}
            </p>
            <span className={`shrink-0 text-[10px] font-semibold px-2 py-0.5 rounded-full ${palette.badge}`}>
              {lesson.lesson_type_display || lesson.lesson_type}
            </span>
          </div>

          <div className={`flex items-center gap-1.5 text-xs ${isDark ? "text-slate-400" : "text-slate-500"}`}>
            <Clock className="h-3 w-3 shrink-0" />
            <span className="font-medium">
              {formatTime(lesson.start_time)} — {formatTime(lesson.end_time)}
            </span>
          </div>

          <div className={`flex items-center gap-1.5 text-xs ${isDark ? "text-slate-400" : "text-slate-500"}`}>
            <Users className="h-3 w-3 shrink-0" />
            <span>{lesson.group}</span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-1.5 border-t border-white/5 mt-1.5">
          <span className={`text-[11px] font-medium truncate ${isDark ? "text-slate-400" : "text-slate-500"}`}>
            {lesson.teacher}
          </span>

          <motion.div
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: hovered ? 1 : 0, x: hovered ? 0 : 8 }}
            transition={{ duration: 0.2 }}
            className="shrink-0"
          >
            <span
              className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-md transition-colors
                ${isDark
                  ? "bg-white/10 text-white hover:bg-white/20"
                  : "bg-slate-800/10 text-slate-700 hover:bg-slate-800/20"
                }`}
            >
              <Eye className="h-3 w-3" />
              Details
            </span>
          </motion.div>
        </div>
      </div>
    </motion.div>
  )
}
