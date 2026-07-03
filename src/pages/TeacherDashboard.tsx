import { useMemo } from "react"
import { motion } from "framer-motion"
import { useTranslation } from "react-i18next"
import { Users, BookOpen, Calendar, Clock, MapPin, Layers, NotebookText } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useAuthStore } from "@/store/authStore"
import { useGroups } from "@/hooks/useGroups"
import { useLessons } from "@/hooks/useLessons"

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

export function TeacherDashboard() {
  const { t } = useTranslation()
  const user = useAuthStore((s) => s.user)
  const { data: groupsData, isLoading: groupsLoading } = useGroups()
  const groups = useMemo(() => groupsData?.results || [], [groupsData])

  const today = new Date()
  const todayStr = today.toISOString().split("T")[0]

  const weekRange = useMemo(() => getWeekRange(new Date()), [])
  const dateFrom = weekRange.start.toISOString().split("T")[0]
  const dateTo = weekRange.end.toISOString().split("T")[0]

  const { data: lessonsData, isLoading: lessonsLoading } = useLessons({
    page: 1,
    date_from: dateFrom,
    date_to: dateTo,
  })
  const lessons = useMemo(() => lessonsData?.results || [], [lessonsData])

  const todayLessons = useMemo(
    () => lessons.filter((l) => l.lesson_date === todayStr),
    [lessons, todayStr]
  )

  const lessonsByDay = useMemo(() => {
    const map: Record<string, typeof lessons> = {}
    for (const l of lessons) {
      if (!map[l.lesson_date]) map[l.lesson_date] = []
      map[l.lesson_date].push(l)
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

  const totalStudents = useMemo(
    () => groups.reduce((sum, g) => sum + (g.student_count || 0), 0),
    [groups]
  )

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
              <span className="mt-0.5 inline-flex items-center rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700 dark:bg-green-900/30 dark:text-green-400">
                {t("teacher.teacher") || "Омӯзгор"}
              </span>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Stats */}
      <motion.div variants={itemVariants} className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <div className="rounded-xl bg-blue-100 p-3 dark:bg-blue-500/10">
              <Layers className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {t("teacher.myGroups") || "Guruhho"}
              </p>
              <p className="text-2xl font-bold text-slate-800 dark:text-white">{groups.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <div className="rounded-xl bg-purple-100 p-3 dark:bg-purple-500/10">
              <Users className="h-5 w-5 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {t("teacher.totalStudents") || "Donishju"}
              </p>
              <p className="text-2xl font-bold text-slate-800 dark:text-white">{totalStudents}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <div className="rounded-xl bg-orange-100 p-3 dark:bg-orange-500/10">
              <BookOpen className="h-5 w-5 text-orange-600 dark:text-orange-400" />
            </div>
            <div>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {t("teacher.todayLessons") || "Darsi imruz"}
              </p>
              <p className="text-2xl font-bold text-slate-800 dark:text-white">
                {todayLessons.length}
              </p>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Groups */}
      <motion.div variants={itemVariants}>
        <h2 className="mb-3 text-lg font-semibold text-slate-800 dark:text-white flex items-center gap-2">
          <Layers className="h-5 w-5 text-[#5b5cf6]" />
          {t("teacher.myGroups") || "Guruhho"}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {groups.map((g) => (
            <Card
              key={g.id}
              className="group hover:shadow-lg dark:hover:shadow-[0_4px_12px_rgba(255,255,255,0.08)] transition-all duration-300"
            >
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-semibold text-slate-800 dark:text-white">{g.name}</h3>
                  <span className="inline-flex items-center rounded-full bg-[#5b5cf6]/10 px-2 py-0.5 text-xs font-medium text-[#5b5cf6]">
                    {g.course}
                  </span>
                </div>
                <div className="space-y-1 text-sm text-slate-500 dark:text-slate-400">
                  <div className="flex items-center gap-2">
                    <Users className="h-3.5 w-3.5" />
                    {(g.student_count ?? 0) + " donishju"}
                  </div>
                  {g.schedule && (
                    <div className="flex items-center gap-2">
                      <Calendar className="h-3.5 w-3.5" />
                      {g.schedule}
                    </div>
                  )}
                  {g.room && (
                    <div className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5" />
                      {g.room}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </motion.div>

      {/* Weekly Timetable */}
      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base text-slate-700 dark:text-slate-200">
              <Calendar className="h-5 w-5 text-[#5b5cf6]" />
              {t("teacher.timetable") || "Ҷадвали дарсӣ"}
              {todayLessons.length > 0 && (
                <span className="ml-2 inline-flex items-center rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700 dark:bg-green-900/30 dark:text-green-400">
                  {todayLessons.length} imruz
                </span>
              )}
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
                                    {l.start_time.slice(0, 5)} - {l.end_time.slice(0, 5)}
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
