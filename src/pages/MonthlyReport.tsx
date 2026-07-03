import { useState, useMemo } from "react"
import { useTranslation } from "react-i18next"
import { motion } from "framer-motion"
import {
  Calendar,
  Users,
  BookOpen,
  FileCheck,
  FileText,
  GraduationCap,
  ClipboardList,
  TrendingUp,
  DollarSign,
  Wallet,
  ArrowUpRight,
  ArrowDownRight,
  Download,
  RotateCcw,
  Loader2,
  BarChart3 as BarChartIcon,
  PieChart as PieChartIcon,
  LineChart as LineChartIcon,
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Input } from "@/components/ui/input"
import { useMonthlyReport } from "@/hooks/useReports"
import type { MonthlyReport as MonthlyReportType } from "@/types/reports"
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts"

const MONTHS = (t: (key: string) => string) => [
  { value: "", label: t("monthlyReport.allMonths") },
  { value: "January", label: t("monthlyReport.january") },
  { value: "February", label: t("monthlyReport.february") },
  { value: "March", label: t("monthlyReport.march") },
  { value: "April", label: t("monthlyReport.april") },
  { value: "May", label: t("monthlyReport.may") },
  { value: "June", label: t("monthlyReport.june") },
  { value: "July", label: t("monthlyReport.july") },
  { value: "August", label: t("monthlyReport.august") },
  { value: "September", label: t("monthlyReport.september") },
  { value: "October", label: t("monthlyReport.october") },
  { value: "November", label: t("monthlyReport.november") },
  { value: "December", label: t("monthlyReport.december") },
]

const currentYear = new Date().getFullYear()
const YEARS = Array.from({ length: 10 }, (_, i) => currentYear - i)

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { transition: { staggerChildren: 0.07 } },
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
  hover: { y: -4, transition: { duration: 0.25 } },
}

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1, y: 0,
    transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] as const },
  },
}

const chartFadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1, y: 0,
    transition: { duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] as const },
  },
}

const gradientColors = [
  { from: "from-violet-500", to: "to-purple-600", shadow: "shadow-violet-500/20" },
  { from: "from-blue-500", to: "to-cyan-600", shadow: "shadow-blue-500/20" },
  { from: "from-emerald-500", to: "to-teal-600", shadow: "shadow-emerald-500/20" },
  { from: "from-amber-500", to: "to-orange-600", shadow: "shadow-amber-500/20" },
  { from: "from-rose-500", to: "to-pink-600", shadow: "shadow-rose-500/20" },
  { from: "from-indigo-500", to: "to-blue-600", shadow: "shadow-indigo-500/20" },
  { from: "from-teal-500", to: "to-emerald-600", shadow: "shadow-teal-500/20" },
  { from: "from-cyan-500", to: "to-sky-600", shadow: "shadow-cyan-500/20" },
  { from: "from-orange-500", to: "to-amber-600", shadow: "shadow-orange-500/20" },
  { from: "from-pink-500", to: "to-rose-600", shadow: "shadow-pink-500/20" },
]

const statIcons = [
  Users,
  BookOpen,
  FileCheck,
  FileText,
  GraduationCap,
  ClipboardList,
  TrendingUp,
  DollarSign,
  Wallet,
  BarChartIcon,
]

function formatCurrency(value: number) {
  return new Intl.NumberFormat("ru-RU", { style: "currency", currency: "TJS", minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(value).replace("TJS", "TJS ")
}

function AnimatedCounter({ value, prefix = "", suffix = "", isCurrency = false }: { value: number; prefix?: string; suffix?: string; isCurrency?: boolean }) {
  const display = useMemo(() => {
    if (isCurrency) return prefix + formatCurrency(value).trim() + suffix
    if (value >= 1_000_000) return prefix + (value / 1_000_000).toFixed(1) + "M" + suffix
    if (value >= 1_000) return prefix + (value / 1_000).toFixed(1) + "K" + suffix
    return prefix + value.toLocaleString() + suffix
  }, [value, prefix, suffix, isCurrency])
  return <span>{display}</span>
}

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl border bg-card/95 backdrop-blur-md p-3 shadow-xl text-xs">
      <p className="font-medium mb-1.5 text-foreground">{label}</p>
      {payload.map((entry: any, idx: number) => (
        <div key={idx} className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.color }} />
          <span className="text-muted-foreground">{entry.name}:</span>
          <span className="font-semibold">{typeof entry.value === "number" ? entry.value.toLocaleString() : entry.value}</span>
        </div>
      ))}
    </div>
  )
}

export function MonthlyReport() {
  const { t } = useTranslation()
  const monthOptions = useMemo(() => MONTHS(t), [t])
  const [selectedMonth, setSelectedMonth] = useState("")
  const [selectedYear, setSelectedYear] = useState(currentYear)

  const { data: report, isLoading, isError, refetch } = useMonthlyReport({
    year: selectedYear,
    month: selectedMonth || undefined,
  })

  const stats = useMemo(() => {
    if (!report) return []
    const items: { label: string; value: number | undefined; icon: typeof Users; gradientIdx: number; isCurrency?: boolean }[] = [
      { label: t("monthlyReport.studentsJoined"), value: report.students_joined, icon: Users, gradientIdx: 0 },
      { label: t("monthlyReport.lessonsCompleted"), value: report.lessons_completed, icon: BookOpen, gradientIdx: 1 },
      { label: t("monthlyReport.homeworkAssigned"), value: report.homework_assigned, icon: FileCheck, gradientIdx: 2 },
      { label: t("monthlyReport.homeworkSubmitted"), value: report.homework_submitted, icon: FileText, gradientIdx: 3 },
      { label: t("monthlyReport.averageGrade"), value: report.average_grade, icon: GraduationCap, gradientIdx: 4 },
      { label: t("monthlyReport.avgExamScore"), value: report.average_exam_score, icon: ClipboardList, gradientIdx: 5 },
      { label: t("monthlyReport.attendancePercent"), value: report.attendance_percentage, icon: TrendingUp, gradientIdx: 6 },
      { label: t("monthlyReport.income"), value: report.income, icon: DollarSign, gradientIdx: 7, isCurrency: true },
      { label: t("monthlyReport.expenses"), value: report.expenses, icon: Wallet, gradientIdx: 8, isCurrency: true },
      { label: t("monthlyReport.growthPercent"), value: report.growth_percentage, icon: BarChartIcon, gradientIdx: 9 },
    ]
    return items.filter((item) => item.value !== undefined && item.value !== null)
  }, [report])

  const homeworkComparisonData = useMemo(() => {
    if (!report) return []
    return [
      { name: t("monthlyReport.assigned"), value: report.homework_assigned ?? 0, fill: "#8b5cf6" },
      { name: t("monthlyReport.submitted"), value: report.homework_submitted ?? 0, fill: "#10b981" },
    ]
  }, [report])

  const incomeExpenseData = useMemo(() => {
    if (!report) return []
    return [
      { name: t("monthlyReport.income"), value: report.income ?? 0, fill: "#10b981" },
      { name: t("monthlyReport.expenses"), value: report.expenses ?? 0, fill: "#f43f5e" },
    ]
  }, [report])

  const attendanceData = useMemo(() => {
    if (!report) return []
    const attendance = report.attendance_percentage ?? 0
    return [
      { name: t("monthlyReport.present"), value: attendance, fill: "#10b981" },
      { name: t("monthlyReport.absent"), value: 100 - attendance, fill: "#f43f5e" },
    ]
  }, [report])

  const monthlyTrendData = useMemo(() => {
    return report?.monthly_data || []
  }, [report])

  const getGrowthArrow = () => {
    const growth = report?.growth_percentage
    if (growth === undefined || growth === null) return null
    if (growth >= 0) return <ArrowUpRight className="h-8 w-8 text-emerald-400" />
    return <ArrowDownRight className="h-8 w-8 text-rose-400" />
  }

  const getGrowthColor = () => {
    const growth = report?.growth_percentage
    if (growth === undefined || growth === null) return ""
    return growth >= 0 ? "text-emerald-400" : "text-rose-400"
  }

  const handleExport = (format: "csv" | "pdf") => {
    console.log(`Exporting ${format}...`, { report, selectedMonth, selectedYear })
  }

  if (isLoading) {
    return (
      <div className="space-y-6 pb-8">
        <div className="flex items-center gap-3 mb-1">
          <Skeleton className="h-12 w-12 rounded-2xl" />
          <div>
            <Skeleton className="h-8 w-48 mb-1" />
            <Skeleton className="h-4 w-32" />
          </div>
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-9 w-32 rounded-xl" />
          <Skeleton className="h-9 w-32 rounded-xl" />
        </div>
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {Array.from({ length: 10 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-2xl" />
          ))}
        </div>
        <div className="grid gap-6 grid-cols-1 lg:grid-cols-2">
          <Skeleton className="h-80 rounded-2xl" />
          <Skeleton className="h-80 rounded-2xl" />
        </div>
        <div className="grid gap-6 grid-cols-1 lg:grid-cols-2">
          <Skeleton className="h-80 rounded-2xl" />
          <Skeleton className="h-80 rounded-2xl" />
        </div>
      </div>
    )
  }

  if (isError) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center justify-center h-[60vh]">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-rose-500 to-pink-600 flex items-center justify-center shadow-lg shadow-rose-500/20">
            <Loader2 className="h-8 w-8 text-white" />
          </div>
          <h2 className="text-xl font-bold">{t("monthlyReport.failedToLoad")}</h2>
          <p className="text-sm text-muted-foreground max-w-sm">{t("monthlyReport.failedDescription")}</p>
          <Button onClick={() => refetch()} className="rounded-xl bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-400 hover:to-pink-500 shadow-lg shadow-rose-500/20">
            <RotateCcw className="h-4 w-4 mr-2" />
            {t("monthlyReport.retry")}
          </Button>
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 pb-8">
      {/* Header */}
      <motion.div variants={fadeUp} initial="hidden" animate="visible" className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg shadow-violet-500/20 ring-1 ring-white/10">
              <Calendar className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
                {t("monthlyReport.title")}
              </h1>
              <p className="text-sm text-muted-foreground">{t("monthlyReport.subtitle")}</p>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            className="rounded-xl text-xs"
            onClick={() => handleExport("csv")}
          >
            <Download className="h-3.5 w-3.5 mr-1.5" />
            {t("monthlyReport.csv")}
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="rounded-xl text-xs"
            onClick={() => handleExport("pdf")}
          >
            <Download className="h-3.5 w-3.5 mr-1.5" />
            {t("monthlyReport.pdf")}
          </Button>
          <Button
            onClick={() => refetch()}
            size="sm"
            className="rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 shadow-lg shadow-violet-500/20 text-xs"
          >
            <RotateCcw className="h-3.5 w-3.5 mr-1.5" />
            {t("monthlyReport.refresh")}
          </Button>
        </div>
      </motion.div>

      {/* Filters */}
      <motion.div variants={fadeUp} initial="hidden" animate="visible" className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 bg-card/50 backdrop-blur-sm rounded-2xl border p-3 shadow-sm">
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium text-muted-foreground">{t("monthlyReport.filterBy")}</span>
        </div>
        <select
          value={selectedYear}
          onChange={(e) => setSelectedYear(Number(e.target.value))}
          className="flex h-9 w-[130px] rounded-xl border bg-background px-3 py-1 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-violet-500/50"
        >
          {YEARS.map((year) => (
            <option key={year} value={year}>{year}</option>
          ))}
        </select>
        <select
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
          className="flex h-9 w-[150px] rounded-xl border bg-background px-3 py-1 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-violet-500/50"
        >
          {monthOptions.map((m) => (
            <option key={m.value} value={m.value}>{m.label}</option>
          ))}
        </select>
        {report?.month && report?.year && (
          <Badge variant="outline" className="rounded-full text-xs px-3 py-1 bg-violet-500/5 text-violet-600 border-violet-200 ml-auto">
            {report.month} {report.year}
          </Badge>
        )}
      </motion.div>

      {/* Growth Highlight */}
      {report?.growth_percentage !== undefined && report?.growth_percentage !== null && (
        <motion.div variants={fadeUp} initial="hidden" animate="visible">
          <Card className="relative overflow-hidden rounded-2xl border-0 bg-gradient-to-br from-gray-900 via-slate-900 to-violet-950 text-white shadow-2xl shadow-violet-500/10">
            <CardContent className="p-6 sm:p-8">
              <div className="flex items-center gap-4 sm:gap-6">
                <div className="h-16 w-16 rounded-2xl bg-white/10 flex items-center justify-center backdrop-blur-sm ring-1 ring-white/20">
                  {getGrowthArrow()}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-400 uppercase tracking-wider">{t("monthlyReport.growthRate")}</p>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className={`text-4xl sm:text-5xl font-bold ${getGrowthColor()}`}>
                      {report.growth_percentage >= 0 ? "+" : ""}{report.growth_percentage.toFixed(1)}%
                    </span>
                    <span className="text-sm text-gray-400">{t("monthlyReport.vsPreviousPeriod")}</span>
                  </div>
                </div>
                <div className="hidden sm:flex items-center gap-3">
                  <div className="text-right">
                    <p className="text-xs text-gray-400">{t("monthlyReport.income")}</p>
                    <p className="text-lg font-semibold text-emerald-400">{formatCurrency(report.income ?? 0)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-400">{t("monthlyReport.expenses")}</p>
                    <p className="text-lg font-semibold text-rose-400">{formatCurrency(report.expenses ?? 0)}</p>
                  </div>
                </div>
              </div>
            </CardContent>
            <div className="absolute -top-16 -right-16 h-40 w-40 rounded-full bg-violet-500/10 blur-3xl" />
            <div className="absolute -bottom-8 -left-8 h-24 w-24 rounded-full bg-blue-500/10 blur-2xl" />
          </Card>
        </motion.div>
      )}

      {/* KPI Stats Cards */}
      <motion.div variants={containerVariants} initial="hidden" animate="visible" className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {stats.map((stat, idx) => {
          const Icon = stat.icon
          const grad = gradientColors[stat.gradientIdx % gradientColors.length]
          return (
            <motion.div key={stat.label} custom={idx} variants={statCardVariants} whileHover="hover">
              <Card className={`relative overflow-hidden rounded-2xl border-0 bg-gradient-to-br ${grad.from} ${grad.to} text-white shadow-xl ${grad.shadow}`}>
                <CardContent className="p-5">
                  <div className="flex items-center justify-between mb-3">
                    <div className="h-10 w-10 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-sm">
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>
                  <p className="text-sm opacity-80 font-medium">{stat.label}</p>
                  <p className="text-2xl font-bold mt-1">
                    <AnimatedCounter value={stat.value ?? 0} isCurrency={stat.isCurrency} />
                  </p>
                </CardContent>
                <div className="absolute -bottom-4 -right-4 h-24 w-24 rounded-full bg-white/5" />
                <div className="absolute -bottom-8 -right-8 h-32 w-32 rounded-full bg-white/5" />
              </Card>
            </motion.div>
          )
        })}
      </motion.div>

      {/* Charts Grid */}
      <div className="grid gap-6 grid-cols-1 lg:grid-cols-2">
        {/* Area Chart - Monthly Trend */}
        <motion.div variants={chartFadeUp} initial="hidden" animate="visible">
          <Card className="group rounded-2xl border bg-card/50 backdrop-blur-sm overflow-hidden shadow-sm hover:shadow-md transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-sm">
                  <LineChartIcon className="h-4 w-4 text-white" />
                </div>
                <h3 className="font-semibold text-sm">{t("monthlyReport.monthlyTrend")}</h3>
              </div>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={monthlyTrendData.length > 0 ? monthlyTrendData : [{ month: "No Data", value: 0 }]}>
                    <defs>
                      <linearGradient id="trendGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.4} />
                    <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Area
                      type="monotone"
                      dataKey="value"
                      stroke="#8b5cf6"
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#trendGradient)"
                      name={t("monthlyReport.value")}
                      dot={{ r: 3, fill: "#8b5cf6", stroke: "white", strokeWidth: 2 }}
                      activeDot={{ r: 5, fill: "#8b5cf6", stroke: "white", strokeWidth: 2 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Bar Chart - Homework Comparison */}
        <motion.div variants={chartFadeUp} initial="hidden" animate="visible">
          <Card className="group rounded-2xl border bg-card/50 backdrop-blur-sm overflow-hidden shadow-sm hover:shadow-md transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-sm">
                  <FileText className="h-4 w-4 text-white" />
                </div>
                <h3 className="font-semibold text-sm">{t("monthlyReport.homeworkComparison")}</h3>
              </div>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={homeworkComparisonData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.4} />
                    <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar
                      dataKey="value"
                      radius={[8, 8, 0, 0]}
                      maxBarSize={80}
                    >
                      {homeworkComparisonData.map((entry, idx) => (
                        <Cell key={idx} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Donut Chart - Attendance */}
        <motion.div variants={chartFadeUp} initial="hidden" animate="visible">
          <Card className="group rounded-2xl border bg-card/50 backdrop-blur-sm overflow-hidden shadow-sm hover:shadow-md transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-cyan-500 to-sky-600 flex items-center justify-center shadow-sm">
                  <PieChartIcon className="h-4 w-4 text-white" />
                </div>
                <h3 className="font-semibold text-sm">{t("monthlyReport.attendanceOverview")}</h3>
              </div>
              <div className="h-[300px] flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={attendanceData}
                      cx="50%"
                      cy="50%"
                      innerRadius={80}
                      outerRadius={120}
                      paddingAngle={4}
                      dataKey="value"
                      startAngle={90}
                      endAngle={-270}
                    >
                      {attendanceData.map((entry, idx) => (
                        <Cell key={idx} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                    <Legend
                      verticalAlign="bottom"
                      height={36}
                      formatter={(value: string) => <span className="text-xs text-muted-foreground">{value}</span>}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-3xl font-bold text-foreground">{report?.attendance_percentage?.toFixed(0) ?? 0}%</span>
                  <span className="text-xs text-muted-foreground">{t("monthlyReport.attendance")}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Bar Chart - Income vs Expenses */}
        <motion.div variants={chartFadeUp} initial="hidden" animate="visible">
          <Card className="group rounded-2xl border bg-card/50 backdrop-blur-sm overflow-hidden shadow-sm hover:shadow-md transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-sm">
                  <DollarSign className="h-4 w-4 text-white" />
                </div>
                <h3 className="font-semibold text-sm">{t("monthlyReport.incomeVsExpenses")}</h3>
              </div>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={incomeExpenseData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.4} />
                    <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis type="category" dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar
                      dataKey="value"
                      radius={[0, 8, 8, 0]}
                      maxBarSize={60}
                    >
                      {incomeExpenseData.map((entry, idx) => (
                        <Cell key={idx} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Empty State */}
      {!report && !isLoading && !isError && (
        <motion.div variants={fadeUp} initial="hidden" animate="visible" className="flex items-center justify-center h-[40vh]">
          <div className="flex flex-col items-center gap-4 text-center">
            <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg shadow-violet-500/20">
              <Calendar className="h-8 w-8 text-white" />
            </div>
            <h2 className="text-xl font-bold">{t("monthlyReport.noData")}</h2>
            <p className="text-sm text-muted-foreground max-w-sm">{t("monthlyReport.noDataDescription")}</p>
            <Button
              onClick={() => { setSelectedMonth(""); setSelectedYear(currentYear) }}
              variant="outline"
              className="rounded-xl"
            >
              <RotateCcw className="h-4 w-4 mr-2" />
              {t("monthlyReport.resetFilters")}
            </Button>
          </div>
        </motion.div>
      )}

      {/* Decorative gradient background */}
      <div className="fixed -top-40 -right-40 h-80 w-80 rounded-full bg-violet-500/5 blur-3xl pointer-events-none -z-10" />
      <div className="fixed -bottom-40 -left-40 h-80 w-80 rounded-full bg-blue-500/5 blur-3xl pointer-events-none -z-10" />
    </motion.div>
  )
}
