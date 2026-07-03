import { useTranslation } from "react-i18next"
import { motion } from "framer-motion"
import {
  Users,
  UserCheck,
  BookOpen,
  GraduationCap,
  Activity,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useUsers } from "@/hooks/useUsers"
import { useCourses } from "@/hooks/useCourses"
import { useAuthStore } from "@/store/authStore"
import { useThemeStore } from "@/store/themeStore"
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts"

const chartData = [
  { name: "Jan", value: 400 },
  { name: "Feb", value: 300 },
  { name: "Mar", value: 600 },
  { name: "Apr", value: 800 },
  { name: "May", value: 500 },
  { name: "Jun", value: 900 },
  { name: "Jul", value: 700 },
]

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
}

export function AdminDashboard() {
  const { t } = useTranslation()
  const user = useAuthStore((s) => s.user)
  const theme = useThemeStore((s) => s.theme)
  const isDark = theme === "dark"
  const { data: usersData, isLoading: usersLoading } = useUsers({ page: 1 })
  const { data: coursesData, isLoading: coursesLoading } = useCourses()

  const stats = [
    {
      title: t("dashboard.totalUsers"),
      value: usersData?.count ?? 0,
      icon: Users,
      color: "text-blue-600 dark:text-blue-400",
      bg: "bg-blue-100 dark:bg-blue-500/10",
    },
    {
      title: t("dashboard.activeUsers"),
      value: usersData?.results?.filter((u) => u.is_active).length ?? 0,
      icon: UserCheck,
      color: "text-green-600 dark:text-green-400",
      bg: "bg-green-100 dark:bg-green-500/10",
    },
    {
      title: t("dashboard.totalCourses"),
      value: coursesData?.count ?? 0,
      icon: BookOpen,
      color: "text-purple-600 dark:text-purple-400",
      bg: "bg-purple-100 dark:bg-purple-500/10",
    },
    {
      title: t("dashboard.activeCourses"),
      value: coursesData?.results?.filter((c) => c.is_active).length ?? 0,
      icon: GraduationCap,
      color: "text-orange-600 dark:text-orange-400",
      bg: "bg-orange-100 dark:bg-orange-500/10",
    },
  ]

  const isLoading = usersLoading || coursesLoading
  const chartGrid = isDark ? "#334155" : "#e2e8f0"
  const chartAxis = isDark ? "#475569" : "#cbd5e1"
  const chartTick = isDark ? "#94a3b8" : "#64748b"
  const tooltipBg = isDark ? "#1e293b" : "#ffffff"
  const tooltipBorder = isDark ? "#334155" : "#e2e8f0"

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">{t("dashboard.title")}</h1>
        <p className="text-slate-500 dark:text-slate-400">
          {t("dashboard.welcomeBack", { name: user?.full_name || user?.phone_number })}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <motion.div key={stat.title} variants={itemVariants}>
            <Card className="group hover:shadow-lg dark:shadow-none dark:hover:shadow-[0_4px_12px_rgba(255,255,255,0.08)] transition-all duration-300">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-2">
                    <p className="text-sm text-slate-500 dark:text-slate-400">{stat.title}</p>
                    <p className="text-3xl font-bold text-slate-800 dark:text-white">
                      {isLoading ? (
                        <span className="inline-block w-16 h-8 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
                      ) : (
                        stat.value
                      )}
                    </p>
                  </div>
                  <div className={`rounded-xl p-3 ${stat.bg} group-hover:scale-110 transition-transform`}>
                    <stat.icon className={`h-5 w-5 ${stat.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Chart */}
      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg text-slate-700 dark:text-slate-200">
              <Activity className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              {t("dashboard.activityOverview")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={isDark ? 0.2 : 0.15} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={chartGrid} />
                  <XAxis
                    dataKey="name"
                    stroke={chartTick}
                    fontSize={12}
                  />
                  <YAxis
                    stroke={chartTick}
                    fontSize={12}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: tooltipBg,
                      border: `1px solid ${tooltipBorder}`,
                      borderRadius: "8px",
                      color: isDark ? "#e2e8f0" : "#334155",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke="#3b82f6"
                    fillOpacity={1}
                    fill="url(#colorValue)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  )
}
