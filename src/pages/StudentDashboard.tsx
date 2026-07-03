import { useMemo } from "react"
import { motion } from "framer-motion"
import { useTranslation } from "react-i18next"
import { Users, GraduationCap, BookOpen, Calendar, Clock, MapPin, UserCheck } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useAuthStore } from "@/store/authStore"
import { useGroups } from "@/hooks/useGroups"
import { useGroupDetailQuery } from "@/hooks/useGroups"
import { useLessons } from "@/hooks/useLessons"
import { useThemeStore } from "@/store/themeStore"

const DAYS_OF_WEEK = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"]
const DAY_LABELS = ["Du", "Se", "Cho", "Pa", "Ju", "Shan", "Yak"]

function getWeekRange(date: Date) {
  const start = new Date(date)
  const day = start.getDay()
  const diff = day === 0 ? -6 : 1 - day
  start.setDate(start.getDate() + diff)
  start.setHours(0, 0, 0, 0)
  const end = new Date(start)
  end.setDate(end.getDate() + 6)
  end.setHours(23, 59, 59, 999)
  return { start, end }
}

function parseScheduleTime(schedule: string): string {
  const match = schedule.match(/(\d{2}:\d{2})-(\d{2}:\d{2})/)
  if (match) return `${match[1]} - ${match[2]}`
  return schedule
}

function parseScheduleDays(schedule: string): string[] {
  const lower = schedule.toLowerCase()
  return DAYS_OF_WEEK.filter((d) => lower.includes(d))
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
}

export function StudentDashboard() {
  const { t } = useTranslation()
  const user = useAuthStore((s) => s.user)
  const isDark = useThemeStore((s) => s.theme) === "dark"
  const { data: groupsData, isLoading: groupsLoading } = useGroups()
  const groups = useMemo(() => groupsData?.results || [], [groupsData])

  const weekRange = useMemo(() => getWeekRange(new Date()), [])
  const dateFrom = weekRange.start.toISOString().split("T")[0]
  const dateTo = weekRange.end.toISOString().split("T")[0]

  const { data: lessonsData, isLoading: lessonsLoading } = useLessons({
    page: 1,
    date_from: dateFrom,
    date_to: dateTo,
  })
  const lessons = useMemo(() => lessonsData?.results || [], [lessonsData])

  const groupIds = useMemo(() => groups.map((g) => g.id), [groups])
  const firstGroupId = groupIds[0]
  const { data: groupDetail } = useGroupDetailQuery(firstGroupId ?? 0)

  const lessonsByDay = useMemo(() => {
    const map: Record<string, typeof lessons> = {}
    for (const lesson of lessons) {
      const day = lesson.lesson_date
      if (!map[day]) map[day] = []
      map[day].push(lesson)
    }
    return map
  }, [lessons])

  const weekDates = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(weekRange.start)
      d.setDate(weekRange.start.getDate() + i)
      return d
    })
  }, [weekRange])

  const isLoading = groupsLoading || lessonsLoading

  if (isLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      </div>
    )
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      {/* Profile Header */}
      <motion.div variants={itemVariants}>
        <Card className="overflow-hidden">
          <div className="h-24 bg-gradient-to-r from-[#5b5cf6] to-[#22c7ff]" />
          <CardContent className="relative -mt-12 flex items-end gap-4 px-6 pb-4">
            <div className="flex h-20 w-20 items-center justify-center rounded-xl bg-[#141c2b] border-2 border-white text-2xl font-bold text-white shadow-lg">
              {user?.full_name?.charAt(0) || user?.phone_number?.charAt(0) || "?"}
            </div>
            <div className="pb-1">
              <h2 className="text-lg font-bold text-slate-800 dark:text-white">
                {user?.full_name || user?.phone_number}
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">{user?.phone_number}</p>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Groups & Classmates */}
      <motion.div variants={itemVariants}>
        <h2 className="mb-3 text-lg font-semibold text-slate-800 dark:text-white flex items-center gap-2">
          <Users className="h-5 w-5 text-[#5b5cf6]" />
          {t("student.groups") || "Guruhlarim"}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {groups.map((g) => (
            <GroupCard key={g.id} group={g} />
          ))}
        </div>
      </motion.div>

      {/* Classmates from first group */}
      {groupDetail && groupDetail.students && groupDetail.students.length > 0 && (
        <motion.div variants={itemVariants}>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base text-slate-700 dark:text-slate-200">
                <UserCheck className="h-5 w-5 text-[#5b5cf6]" />
                {t("student.classmates") || "Hamkurson"} ({groupDetail.name})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {groupDetail.students.map((s, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-2 rounded-lg bg-slate-100 dark:bg-slate-800 px-3 py-1.5 text-sm text-slate-700 dark:text-slate-300"
                  >
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#5b5cf6]/10 text-xs font-bold text-[#5b5cf6]">
                      {s.charAt(0)}
                    </div>
                    {s}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Weekly Timetable */}
      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base text-slate-700 dark:text-slate-200">
              <Calendar className="h-5 w-5 text-[#5b5cf6]" />
              {t("student.timetable") || "Ҷадвали дарсӣ"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] border-collapse">
                <thead>
                  <tr>
                    {weekDates.map((d, i) => (
                      <th
                        key={i}
                        className={`border border-slate-200 dark:border-slate-700 p-2 text-xs font-medium ${
                          d.toDateString() === new Date().toDateString()
                            ? "bg-[#5b5cf6]/10 text-[#5b5cf6]"
                            : "text-slate-500 dark:text-slate-400"
                        }`}
                      >
                        <div>{DAY_LABELS[i]}</div>
                        <div className="text-lg font-bold">{d.getDate()}</div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    {weekDates.map((d, i) => {
                      const dateStr = d.toISOString().split("T")[0]
                      const dayLessons = lessonsByDay[dateStr] || []
                      return (
                        <td
                          key={i}
                          className={`border border-slate-200 dark:border-slate-700 p-1 align-top ${
                            d.toDateString() === new Date().toDateString()
                              ? "bg-[#5b5cf6]/5"
                              : ""
                          }`}
                        >
                          {dayLessons.length === 0 ? (
                            <div className="p-2 text-center text-xs text-slate-400 dark:text-slate-500">
                              -
                            </div>
                          ) : (
                            <div className="space-y-1">
                              {dayLessons.map((l) => (
                                <div
                                  key={l.id}
                                  className="rounded bg-[#5b5cf6]/10 p-1.5 text-xs"
                                >
                                  <div className="font-medium text-[#5b5cf6]">
                                    {l.start_time.slice(0, 5)}
                                  </div>
                                  <div className="text-slate-700 dark:text-slate-300">
                                    {l.group}
                                  </div>
                                  <div className="text-slate-500 dark:text-slate-400">
                                    {l.course}
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </td>
                      )
                    })}
                  </tr>
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  )
}

function GroupCard({ group }: { group: { id: number; name: string; course: string; teacher: string | null; schedule?: string; room?: string; student_count?: number } }) {
  const isDark = useThemeStore((s) => s.theme) === "dark"
  const days = group.schedule ? parseScheduleDays(group.schedule) : []
  const time = group.schedule ? parseScheduleTime(group.schedule) : ""

  return (
    <Card className="group hover:shadow-lg dark:hover:shadow-[0_4px_12px_rgba(255,255,255,0.08)] transition-all duration-300">
      <CardContent className="p-5">
        <div className="flex items-start justify-between mb-3">
          <div>
            <h3 className="font-semibold text-slate-800 dark:text-white">{group.name}</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">{group.course}</p>
          </div>
          <div className="rounded-xl bg-[#5b5cf6]/10 p-2">
            <GraduationCap className="h-5 w-5 text-[#5b5cf6]" />
          </div>
        </div>
        <div className="space-y-1.5 text-sm text-slate-600 dark:text-slate-400">
          {group.teacher && (
            <div className="flex items-center gap-2">
              <Users className="h-3.5 w-3.5" />
              <span>{group.teacher}</span>
            </div>
          )}
          {time && (
            <div className="flex items-center gap-2">
              <Clock className="h-3.5 w-3.5" />
              <span>{time}</span>
            </div>
          )}
          {days.length > 0 && (
            <div className="flex items-center gap-2">
              <Calendar className="h-3.5 w-3.5" />
              <div className="flex gap-1">
                {DAYS_OF_WEEK.map((d) => (
                  <span
                    key={d}
                    className={`inline-flex h-5 w-6 items-center justify-center rounded text-[10px] font-medium uppercase ${
                      days.includes(d)
                        ? "bg-[#5b5cf6]/10 text-[#5b5cf6]"
                        : "text-slate-400 dark:text-slate-600"
                    }`}
                  >
                    {d.slice(0, 2)}
                  </span>
                ))}
              </div>
            </div>
          )}
          {group.room && (
            <div className="flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5" />
              <span>{group.room}</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
