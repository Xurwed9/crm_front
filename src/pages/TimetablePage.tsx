import { useTranslation } from "react-i18next"
import { useState, useMemo, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Calendar, ChevronLeft, ChevronRight, Clock, Filter, X, Loader2, BookOpen, CalendarDays,
} from "lucide-react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useLessons } from "@/hooks/useLessons"
import { useThemeStore } from "@/store/themeStore"
import { TimetableCard, resetColorMap } from "@/components/timetable/TimetableCard"
import { CurrentTimeLine } from "@/components/timetable/CurrentTimeLine"
import type { Lesson } from "@/types/lesson"

const ease = [0.25, 0.46, 0.45, 0.94] as const

const DAY_KEYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"]

const HOURS = Array.from({ length: 12 }, (_, i) => `${i + 8}:00`)

const HOUR_HEIGHT = 80

function formatTime(timeStr: string): string {
  return timeStr.slice(0, 5)
}

function parseTimeToMinutes(timeStr: string): number {
  const parts = timeStr.split(":")
  return parseInt(parts[0]) * 60 + parseInt(parts[1] || "0")
}

function dateToDayIndex(dateStr: string): number {
  const d = new Date(dateStr)
  return d.getDay() === 0 ? 6 : d.getDay() - 1
}

function isDateInRange(dateStr: string, startDate: Date, endDate: Date): boolean {
  const d = new Date(dateStr)
  return d >= startDate && d <= endDate
}

function getWeekRange(date: Date): { start: Date; end: Date } {
  const d = new Date(date)
  const day = d.getDay()
  const diff = d.getDate() - day + (day === 0 ? -6 : 1)
  const monday = new Date(d.setDate(diff))
  monday.setHours(0, 0, 0, 0)
  const sunday = new Date(monday)
  sunday.setDate(monday.getDate() + 6)
  sunday.setHours(23, 59, 59, 999)
  return { start: monday, end: sunday }
}

export function TimetablePage() {
  const { t } = useTranslation()
  const isDark = useThemeStore((s) => s.theme) === "dark"
  const [viewMode, setViewMode] = useState<"day" | "week">("week")
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedDay, setSelectedDay] = useState(new Date().getDay() - 1)
  const [filterOpen, setFilterOpen] = useState(false)
  const [selectedGroup, setSelectedGroup] = useState<string>("all")

  const weekRange = useMemo(() => getWeekRange(currentDate), [currentDate])

  const dateFrom = weekRange.start.toISOString().split("T")[0]
  const dateTo = weekRange.end.toISOString().split("T")[0]

  const { data: lessonsData, isLoading } = useLessons({ page: 1, date_from: dateFrom, date_to: dateTo })
  const allLessons = useMemo(() => lessonsData?.results || [], [lessonsData])

  useEffect(() => { resetColorMap() }, [allLessons])

  const groups = useMemo(() => {
    const g = new Set<string>()
    allLessons.forEach((l) => g.add(l.group))
    return Array.from(g).sort()
  }, [allLessons])

  const filteredByGroup = useMemo(() => {
    if (selectedGroup === "all") return allLessons
    return allLessons.filter((l) => l.group === selectedGroup)
  }, [allLessons, selectedGroup])

  const visibleLessons = useMemo(() => {
    return filteredByGroup.filter((l) => isDateInRange(l.lesson_date, weekRange.start, weekRange.end))
  }, [filteredByGroup, weekRange])

  const weekDates = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(weekRange.start)
      d.setDate(weekRange.start.getDate() + i)
      return d
    })
  }, [weekRange])

  const lessonsByDay = useMemo(() => {
    const map = new Map<number, Lesson[]>()
    for (const lesson of visibleLessons) {
      const dayIdx = dateToDayIndex(lesson.lesson_date)
      if (!map.has(dayIdx)) map.set(dayIdx, [])
      map.get(dayIdx)!.push(lesson)
    }
    for (const [, lessons] of map) {
      lessons.sort((a, b) => parseTimeToMinutes(a.start_time) - parseTimeToMinutes(b.start_time))
    }
    return map
  }, [visibleLessons])

  const navigateBack = () => {
    const newDate = new Date(currentDate)
    if (viewMode === "week") newDate.setDate(newDate.getDate() - 7)
    else newDate.setDate(newDate.getDate() - 1)
    setCurrentDate(newDate)
  }

  const navigateForward = () => {
    const newDate = new Date(currentDate)
    if (viewMode === "week") newDate.setDate(newDate.getDate() + 7)
    else newDate.setDate(newDate.getDate() + 1)
    setCurrentDate(newDate)
  }

  const goToday = () => {
    const now = new Date()
    setCurrentDate(now)
    setSelectedDay(now.getDay() - 1)
  }

  const weekHeader = useMemo(() => {
    if (viewMode === "week") {
      return `${weekDates[0]?.toLocaleDateString("en-US", { month: "short", day: "numeric" })} — ${weekDates[6]?.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`
    }
    const d = weekDates[selectedDay >= 0 && selectedDay < 7 ? selectedDay : 0]
    return d?.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" }) || ""
  }, [viewMode, weekDates, selectedDay])

  const todayIndex = new Date().getDay() - 1

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 pb-10">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0, transition: { duration: 0.5, ease } }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Calendar className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white">
              {t("timetable.title")}
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">{t("timetable.subtitle")}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-slate-100 dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-white/[0.08] p-0.5">
            {(["day", "week"] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  viewMode === mode
                    ? "bg-gradient-to-r from-indigo-500 to-cyan-500 text-white shadow-sm"
                    : "text-slate-500 dark:text-[#94a3b8] hover:text-slate-800 dark:hover:text-white"
                }`}
              >
                {t(`timetable.${mode}`)}
              </button>
            ))}
          </div>
          <button
            onClick={() => setFilterOpen(!filterOpen)}
            className={`h-9 px-3 rounded-xl border transition-all flex items-center gap-2 text-xs font-medium ${
              filterOpen
                ? "bg-indigo-500/10 border-indigo-500/30 text-indigo-600 dark:text-indigo-400"
                : "bg-slate-100 dark:bg-white/[0.04] border-slate-200 dark:border-white/[0.08] text-slate-500 dark:text-[#94a3b8] hover:text-slate-800 dark:hover:text-white"
            }`}
          >
            <Filter className="h-3.5 w-3.5" />
            {t("timetable.filter")}
            {selectedGroup !== "all" && <span className="h-2 w-2 rounded-full bg-indigo-500" />}
          </button>
        </div>
      </motion.div>

      {/* Filter bar */}
      <AnimatePresence>
        {filterOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease }}
            className="overflow-hidden"
          >
            <div className="bg-white dark:bg-[#141c2b]/80 backdrop-blur-sm rounded-xl border border-slate-200 dark:border-white/[0.08] p-3 shadow-sm">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-slate-500 dark:text-[#94a3b8]">
                  {t("timetable.group")}:
                </span>
                {["all", ...groups].map((g) => (
                  <button
                    key={g}
                    onClick={() => setSelectedGroup(g)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      selectedGroup === g
                        ? "bg-gradient-to-r from-indigo-500 to-cyan-500 text-white shadow-sm"
                        : "bg-slate-100 dark:bg-white/[0.04] text-slate-600 dark:text-[#94a3b8] hover:text-slate-800 dark:hover:text-white border border-slate-200 dark:border-white/[0.08]"
                    }`}
                  >
                    {g === "all" ? t("timetable.allGroups") : g}
                  </button>
                ))}
                {selectedGroup !== "all" && (
                  <button onClick={() => setSelectedGroup("all")} className="text-xs text-rose-500 hover:underline ml-2">
                    <X className="h-3 w-3 inline" /> {t("timetable.clear")}
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navigation */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0, transition: { duration: 0.5, ease, delay: 0.1 } }}
        className="flex items-center justify-between bg-white dark:bg-[#141c2b]/60 backdrop-blur-sm rounded-xl border border-slate-200 dark:border-white/[0.08] p-3 shadow-sm"
      >
        <div className="flex items-center gap-2">
          <button
            onClick={navigateBack}
            className="h-8 w-8 rounded-lg bg-slate-100 dark:bg-white/[0.04] hover:bg-slate-200 dark:hover:bg-white/[0.08] border border-slate-200 dark:border-white/[0.08] flex items-center justify-center text-slate-500 dark:text-[#94a3b8] hover:text-slate-800 dark:hover:text-white transition-all"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <h2 className="text-sm font-semibold text-slate-800 dark:text-white min-w-[200px] text-center">
            {weekHeader}
          </h2>
          <button
            onClick={navigateForward}
            className="h-8 w-8 rounded-lg bg-slate-100 dark:bg-white/[0.04] hover:bg-slate-200 dark:hover:bg-white/[0.08] border border-slate-200 dark:border-white/[0.08] flex items-center justify-center text-slate-500 dark:text-[#94a3b8] hover:text-slate-800 dark:hover:text-white transition-all"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <Button variant="outline" size="sm" onClick={goToday} className="ml-1 rounded-lg h-8 text-xs">
            <CalendarDays className="h-3.5 w-3.5 mr-1" />
            {t("timetable.todayBtn")}
          </Button>
        </div>
        {viewMode === "week" && (
          <div className="hidden sm:flex items-center gap-1">
            {weekDates.map((date, idx) => {
              const isToday = date.toDateString() === new Date().toDateString()
              return (
                <button
                  key={idx}
                  onClick={() => { setSelectedDay(idx); setViewMode("day") }}
                  className={`px-2.5 py-1.5 rounded-lg text-center transition-all ${
                    isToday
                      ? "bg-gradient-to-r from-indigo-500 to-cyan-500 text-white shadow-sm"
                      : "text-slate-500 dark:text-[#94a3b8] hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06]"
                  }`}
                >
                  <p className="text-[10px] font-medium">{date.toLocaleDateString("en-US", { weekday: "short" })}</p>
                  <p className="text-xs font-bold">{date.getDate()}</p>
                </button>
              )
            })}
          </div>
        )}
      </motion.div>

      {/* Timetable Grid */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0, transition: { duration: 0.5, ease, delay: 0.2 } }}
      >
        <Card className="border border-slate-200 dark:border-white/[0.08] shadow-sm overflow-hidden bg-white dark:bg-[#141c2b]/60 backdrop-blur-sm">
          {isLoading ? (
            <div className="p-8 space-y-5">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="flex gap-5">
                  <Skeleton className="h-5 w-16 shrink-0" />
                  <Skeleton className="h-5 w-full rounded-lg" />
                </div>
              ))}
            </div>
          ) : visibleLessons.length === 0 ? (
            <div className="p-14 text-center">
              <BookOpen className="h-12 w-12 mx-auto text-slate-300 dark:text-slate-600 mb-4" />
              <p className="text-slate-500 dark:text-[#94a3b8] text-sm font-medium">
                {t("timetable.noLessons")}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <div className="min-w-[900px]">
                {/* Day headers */}
                {viewMode === "week" && (
                  <div className="grid grid-cols-[80px_repeat(7,1fr)] border-b border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#111827]/50">
                    <div className="p-4 text-[10px] font-bold text-slate-500 dark:text-[#94a3b8] uppercase tracking-wider">
                      {t("timetable.time")}
                    </div>
                    {DAY_KEYS.map((day, idx) => {
                      const isToday = new Date().toDateString() === weekDates[idx]?.toDateString()
                      return (
                        <div
                          key={day}
                          className={`p-4 text-center border-l border-slate-200 dark:border-white/[0.08] transition-colors ${
                            isToday ? "bg-indigo-500/5 dark:bg-indigo-500/10" : ""
                          }`}
                        >
                          <p className="text-[11px] font-semibold text-slate-500 dark:text-[#94a3b8]">
                            {t(`timetable.${day}Short`)}
                          </p>
                          <p className={`text-xs font-bold mt-0.5 ${isToday ? "text-indigo-600 dark:text-indigo-400" : "text-slate-800 dark:text-white"}`}>
                            {weekDates[idx]?.getDate()}
                          </p>
                        </div>
                      )
                    })}
                  </div>
                )}

                {/* Time slots + Day columns */}
                <div className={`${viewMode === "week" ? "grid grid-cols-[80px_repeat(7,1fr)]" : "grid grid-cols-[80px_1fr]"}`}>
                  {/* Time labels */}
                  <div className="border-r border-slate-200 dark:border-white/[0.08]">
                    {HOURS.map((hour) => (
                      <div
                        key={hour}
                        className="flex items-start pt-2 px-3 border-b border-slate-100 dark:border-white/[0.05]"
                        style={{ height: `${HOUR_HEIGHT}px` }}
                      >
                        <span className="text-[11px] font-semibold text-slate-400 dark:text-[#94a3b8]">
                          {hour}
                        </span>
                      </div>
                    ))}
                  </div>

                  {viewMode === "week" ? (
                    DAY_KEYS.map((_, dayIdx) => {
                      const dayLessons = lessonsByDay.get(dayIdx) || []
                      const isToday = dayIdx === todayIndex
                      return (
                        <div
                          key={dayIdx}
                          className={`relative border-r border-slate-200 dark:border-white/[0.08] last:border-r-0 ${
                            isToday ? "bg-indigo-500/[0.02] dark:bg-indigo-500/[0.03]" : ""
                          }`}
                        >
                          {HOURS.map((hour) => (
                            <div
                              key={hour}
                              className="border-b border-slate-100 dark:border-white/[0.05]"
                              style={{ height: `${HOUR_HEIGHT}px` }}
                            />
                          ))}
                          {isToday && <CurrentTimeLine visible />}
                          {dayLessons.map((lesson) => (
                            <TimetableCard key={lesson.id} lesson={lesson} />
                          ))}
                        </div>
                      )
                    })
                  ) : (
                    <div className="relative">
                      {HOURS.map((hour) => (
                        <div
                          key={hour}
                          className="border-b border-slate-100 dark:border-white/[0.05]"
                          style={{ height: `${HOUR_HEIGHT}px` }}
                        />
                      ))}
                      {(() => {
                        const dayIdx = selectedDay >= 0 && selectedDay < 7 ? selectedDay : 0
                        const isToday = dayIdx === todayIndex
                        return (
                          <>
                            {isToday && <CurrentTimeLine visible />}
                            {(lessonsByDay.get(dayIdx) || []).map((lesson) => (
                              <TimetableCard key={lesson.id} lesson={lesson} />
                            ))}
                          </>
                        )
                      })()}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </Card>
      </motion.div>
    </motion.div>
  )
}
