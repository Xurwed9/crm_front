import { useState, useMemo } from "react"
import { useTranslation } from "react-i18next"
import { motion } from "framer-motion"
import { useNavigate } from "react-router-dom"
import {
  BarChart3, Users, GraduationCap, BookOpen, Calendar,
  CheckCircle2, Star, Target, DollarSign, AlertTriangle,
  TrendingUp, ArrowRight, Loader2, RefreshCw, Download,
  Printer, FileText, Search,
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import {
  useAttendanceReport,
  useMonthlyReport,
  usePaymentsReport,
  useStudentsReport,
  useTeachersReport,
} from "@/hooks/useReports"

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { transition: { staggerChildren: 0.06 } },
}

const statCardVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.95 },
  visible: (i: number) => ({
    opacity: 1, y: 0, scale: 1,
    transition: { delay: i * 0.06, duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] as const },
  }),
}

const cardVariants = {
  hidden: { opacity: 0, y: 24, scale: 0.97 },
  visible: {
    opacity: 1, y: 0, scale: 1,
    transition: { duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] as const },
  },
  hover: { y: -6, transition: { duration: 0.25 } },
}

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1, y: 0,
    transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] as const },
  },
}

function AnimatedCounter({ value, prefix = "", suffix = "" }: { value: number; prefix?: string; suffix?: string }) {
  const display = useMemo(() => {
    if (value >= 1_000_000) return prefix + (value / 1_000_000).toFixed(1) + "M" + suffix
    if (value >= 1_000) return prefix + (value / 1_000).toFixed(1) + "K" + suffix
    return prefix + value.toLocaleString() + suffix
  }, [value, prefix, suffix])
  return <span>{display}</span>
}

const reportModules = (t: (key: string) => string) => [
  {
    title: t("reportsDashboard.modules.attendance"),
    description: t("reportsDashboard.modules.attendanceDesc"),
    icon: Calendar,
    path: "/reports/attendance",
    gradient: "from-blue-500 to-cyan-600",
    shadow: "shadow-blue-500/20",
  },
  {
    title: t("reportsDashboard.modules.monthly"),
    description: t("reportsDashboard.modules.monthlyDesc"),
    icon: TrendingUp,
    path: "/reports/monthly",
    gradient: "from-purple-500 to-violet-600",
    shadow: "shadow-purple-500/20",
  },
  {
    title: t("reportsDashboard.modules.payments"),
    description: t("reportsDashboard.modules.paymentsDesc"),
    icon: DollarSign,
    path: "/reports/payments",
    gradient: "from-emerald-500 to-teal-600",
    shadow: "shadow-emerald-500/20",
  },
  {
    title: t("reportsDashboard.modules.students"),
    description: t("reportsDashboard.modules.studentsDesc"),
    icon: Users,
    path: "/reports/students",
    gradient: "from-rose-500 to-pink-600",
    shadow: "shadow-rose-500/20",
  },
  {
    title: t("reportsDashboard.modules.teachers"),
    description: t("reportsDashboard.modules.teachersDesc"),
    icon: GraduationCap,
    path: "/reports/teachers",
    gradient: "from-orange-500 to-amber-600",
    shadow: "shadow-orange-500/20",
  },
]

export function ReportsDashboard() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [search, setSearch] = useState("")

  const { data: attendance } = useAttendanceReport()
  const { data: monthly } = useMonthlyReport()
  const { data: payments } = usePaymentsReport()
  const { data: students } = useStudentsReport()
  const { data: teachers } = useTeachersReport()

  const kpis = useMemo(() => [
    {
      label: t("reportsDashboard.totalStudents"),
      value: students?.total_students || 0,
      icon: Users,
      gradient: "from-blue-500 to-blue-600",
      shadow: "shadow-blue-500/20",
    },
    {
      label: t("reportsDashboard.totalTeachers"),
      value: teachers?.total_teachers || 0,
      icon: GraduationCap,
      gradient: "from-violet-500 to-purple-600",
      shadow: "shadow-violet-500/20",
    },
    {
      label: t("reportsDashboard.attendanceRate"),
      value: attendance?.attendance_percentage || 0,
      icon: CheckCircle2,
      suffix: "%",
      gradient: "from-emerald-500 to-emerald-600",
      shadow: "shadow-emerald-500/20",
    },
    {
      label: t("reportsDashboard.homeworkCompletion"),
      value: teachers?.homework_completion_rate || monthly?.homework_submitted || 0,
      icon: BookOpen,
      suffix: "%",
      gradient: "from-amber-500 to-orange-600",
      shadow: "shadow-amber-500/20",
    },
    {
      label: t("reportsDashboard.averageExamScore"),
      value: monthly?.average_exam_score || 0,
      icon: Target,
      gradient: "from-rose-500 to-pink-600",
      shadow: "shadow-rose-500/20",
    },
    {
      label: t("reportsDashboard.averageGrade"),
      value: monthly?.average_grade || 0,
      icon: Star,
      gradient: "from-yellow-500 to-amber-600",
      shadow: "shadow-yellow-500/20",
    },
    {
      label: t("reportsDashboard.monthlyRevenue"),
      value: payments?.monthly_revenue || 0,
      icon: DollarSign,
      prefix: "TJS ",
      gradient: "from-emerald-500 to-teal-600",
      shadow: "shadow-emerald-500/20",
    },
    {
      label: t("reportsDashboard.outstandingDebts"),
      value: payments?.outstanding_debts || 0,
      icon: AlertTriangle,
      prefix: "TJS ",
      gradient: "from-red-500 to-rose-600",
      shadow: "shadow-red-500/20",
    },
  ], [attendance, monthly, payments, students, teachers])

  const modules = useMemo(() => reportModules(t), [t])

  const filteredModules = useMemo(() => {
    if (!search) return modules
    return modules.filter((m) =>
      m.title.toLowerCase().includes(search.toLowerCase()) ||
      m.description.toLowerCase().includes(search.toLowerCase())
    )
  }, [search])

  const isLoading = !attendance && !monthly && !payments && !students && !teachers

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 pb-8">
      {/* Header */}
      <motion.div variants={fadeUp} initial="hidden" animate="visible" className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/20 ring-1 ring-white/10">
              <BarChart3 className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                {t("reportsDashboard.title")}
              </h1>
              <p className="text-sm text-muted-foreground">{t("reportsDashboard.subtitle")}</p>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="rounded-xl text-xs" onClick={() => window.print()}>
            <Printer className="h-3.5 w-3.5 mr-1.5" />
            {t("reportsDashboard.print")}
          </Button>
          <Button variant="outline" size="sm" className="rounded-xl text-xs">
            <Download className="h-3.5 w-3.5 mr-1.5" />
            {t("reportsDashboard.export")}
          </Button>
          <Button variant="outline" size="sm" className="rounded-xl text-xs">
            <RefreshCw className="h-3.5 w-3.5 mr-1.5" />
            {t("reportsDashboard.refresh")}
          </Button>
        </div>
      </motion.div>

      {/* Search */}
      <motion.div variants={fadeUp} initial="hidden" animate="visible" className="bg-card/50 backdrop-blur-sm rounded-2xl border p-3 shadow-sm">
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={t("reportsDashboard.searchPlaceholder")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 rounded-xl h-9 text-sm"
          />
        </div>
      </motion.div>

      {/* KPI Cards */}
      {isLoading ? (
        <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-8">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
      ) : (
        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-8">
          {kpis.map((kpi, idx) => (
            <motion.div key={kpi.label} custom={idx} variants={statCardVariants}>
              <Card className={`relative overflow-hidden rounded-2xl border-0 bg-gradient-to-br ${kpi.gradient} text-white shadow-xl ${kpi.shadow}`}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="h-8 w-8 rounded-lg bg-white/20 flex items-center justify-center backdrop-blur-sm">
                      <kpi.icon className="h-4 w-4" />
                    </div>
                  </div>
                  <p className="text-[10px] opacity-80 font-medium truncate">{kpi.label}</p>
                  <p className="text-lg font-bold mt-0.5">
                    <AnimatedCounter value={kpi.value} prefix={kpi.prefix || ""} suffix={kpi.suffix || ""} />
                  </p>
                </CardContent>
                <div className="absolute -bottom-4 -right-4 h-20 w-20 rounded-full bg-white/5" />
                <div className="absolute -bottom-8 -right-8 h-28 w-28 rounded-full bg-white/5" />
              </Card>
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Report Module Cards */}
      <motion.div variants={fadeUp} initial="hidden" animate="visible">
        <h2 className="text-lg font-semibold mb-4">{t("reportsDashboard.availableReports")}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredModules.length === 0 ? (
            <div className="col-span-full p-8 text-center text-muted-foreground">
              <BarChart3 className="h-10 w-10 mx-auto mb-2 opacity-30" />
              <p>{t("reportsDashboard.noReportsMatch")}</p>
            </div>
          ) : (
            filteredModules.map((module, idx) => (
              <motion.div
                key={module.path}
                variants={cardVariants}
                custom={idx}
                whileHover="hover"
                className="rounded-2xl border bg-card/50 backdrop-blur-sm overflow-hidden shadow-sm cursor-pointer group"
                onClick={() => navigate(module.path)}
              >
                <div className="p-5">
                  <div className="flex items-start justify-between mb-4">
                    <div className={`h-12 w-12 rounded-xl bg-gradient-to-br ${module.gradient} flex items-center justify-center shadow-lg ${module.shadow}`}>
                      <module.icon className="h-6 w-6 text-white" />
                    </div>
                    <ArrowRight className="h-5 w-5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <h3 className="font-semibold mb-1">{module.title}</h3>
                  <p className="text-sm text-muted-foreground line-clamp-2">{module.description}</p>
                </div>
                <div className={`h-1 w-0 group-hover:w-full transition-all duration-500 bg-gradient-to-r ${module.gradient}`} />
              </motion.div>
            ))
          )}
        </div>
      </motion.div>

      {/* Quick Stats Overview */}
      {!isLoading && (
        <motion.div variants={fadeUp} initial="hidden" animate="visible">
          <h2 className="text-lg font-semibold mb-4">{t("reportsDashboard.quickOverview")}</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Card className="rounded-2xl border bg-card/50 backdrop-blur-sm shadow-sm">
              <CardContent className="p-5">
                <div className="flex items-center gap-2 mb-3">
                  <div className="h-8 w-8 rounded-lg bg-blue-500/10 flex items-center justify-center">
                    <Users className="h-4 w-4 text-blue-600" />
                  </div>
                  <span className="font-medium text-sm">{t("reportsDashboard.students")}</span>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{t("reportsDashboard.total")}</span>
                    <span className="font-semibold">{students?.total_students || 0}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{t("reportsDashboard.active")}</span>
                    <span className="font-semibold text-emerald-600">{students?.active_students || 0}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{t("reportsDashboard.inactive")}</span>
                    <span className="font-semibold text-rose-600">{students?.inactive_students || 0}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border bg-card/50 backdrop-blur-sm shadow-sm">
              <CardContent className="p-5">
                <div className="flex items-center gap-2 mb-3">
                  <div className="h-8 w-8 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                    <DollarSign className="h-4 w-4 text-emerald-600" />
                  </div>
                  <span className="font-medium text-sm">{t("reportsDashboard.payments")}</span>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{t("reportsDashboard.totalRevenue")}</span>
                    <span className="font-semibold">{payments?.total_revenue ? `TJS ${payments.total_revenue}` : "TJS 0"}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{t("reportsDashboard.monthly")}</span>
                    <span className="font-semibold text-emerald-600">{payments?.monthly_revenue ? `TJS ${payments.monthly_revenue}` : "TJS 0"}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{t("reportsDashboard.outstanding")}</span>
                    <span className="font-semibold text-rose-600">{payments?.outstanding_debts ? `TJS ${payments.outstanding_debts}` : "TJS 0"}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border bg-card/50 backdrop-blur-sm shadow-sm">
              <CardContent className="p-5">
                <div className="flex items-center gap-2 mb-3">
                  <div className="h-8 w-8 rounded-lg bg-purple-500/10 flex items-center justify-center">
                    <GraduationCap className="h-4 w-4 text-purple-600" />
                  </div>
                  <span className="font-medium text-sm">{t("reportsDashboard.teachers")}</span>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{t("reportsDashboard.total")}</span>
                    <span className="font-semibold">{teachers?.total_teachers || 0}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{t("reportsDashboard.active")}</span>
                    <span className="font-semibold text-emerald-600">{teachers?.active_teachers || 0}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{t("reportsDashboard.lessons")}</span>
                    <span className="font-semibold">{teachers?.lessons_conducted || 0}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </motion.div>
      )}
    </motion.div>
  )
}
