import { useState, useMemo } from "react"
import { useTranslation } from "react-i18next"
import { motion } from "framer-motion"
import {
  Users, Calendar, RefreshCw, Download, FileText,
  Loader2, CheckCircle2, XCircle, Clock, AlertCircle,
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Input } from "@/components/ui/input"
import { useAttendanceReport } from "@/hooks/useReports"
import type { AttendanceReport as AttendanceReportType } from "@/types/reports"
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  Area, AreaChart,
} from "recharts"

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { transition: { staggerChildren: 0.07 } },
}

const statCardVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.95 },
  visible: (i: number) => ({
    opacity: 1, y: 0, scale: 1,
    transition: { delay: i * 0.08, duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] as const },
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

function AnimatedCounter({ value, suffix = "" }: { value: number; suffix?: string }) {
  const display = useMemo(() => {
    if (value >= 1_000_000) return (value / 1_000_000).toFixed(1) + "M" + suffix
    if (value >= 1_000) return (value / 1_000).toFixed(1) + "K" + suffix
    return value.toLocaleString() + suffix
  }, [value, suffix])
  return <span>{display}</span>
}

const CHART_COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#f43f5e", "#8b5cf6"]
const PIE_COLORS = ["#10b981", "#f43f5e", "#f59e0b", "#8b5cf6"]

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl border bg-background/95 backdrop-blur-sm p-3 shadow-lg text-xs">
      <p className="font-medium mb-1">{label}</p>
      {payload.map((entry: any, idx: number) => (
        <div key={idx} className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.color }} />
          <span className="text-muted-foreground">{entry.name}: </span>
          <span className="font-semibold">{entry.value}{entry.name === "Percentage" ? "%" : ""}</span>
        </div>
      ))}
    </div>
  )
}

function AttendanceCircularProgress({ percentage }: { percentage: number }) {
  const { t } = useTranslation()
  const radius = 80
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (percentage / 100) * circumference

  return (
    <div className="relative flex items-center justify-center">
      <svg width="200" height="200" className="-rotate-90">
        <circle
          cx="100" cy="100" r={radius}
          fill="none"
          stroke="hsl(var(--muted))"
          strokeWidth="12"
          className="opacity-30"
        />
        <motion.circle
          cx="100" cy="100" r={radius}
          fill="none"
          stroke="url(#progressGradient)"
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.5, ease: [0.25, 0.46, 0.45, 0.94] as const }}
        />
        <defs>
          <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#10b981" />
            <stop offset="100%" stopColor="#3b82f6" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <motion.div
          className="text-center"
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.5, ease: [0.25, 0.46, 0.45, 0.94] as const }}
        >
          <p className="text-4xl font-bold">{Math.round(percentage)}%</p>
          <p className="text-xs text-muted-foreground mt-1">{t("attendanceReport.attendance")}</p>
        </motion.div>
      </div>
    </div>
  )
}

function LoadingSkeleton() {
  return (
    <div className="space-y-6 pb-8">
      <div className="flex items-center gap-3">
        <Skeleton className="h-12 w-12 rounded-2xl" />
        <div>
          <Skeleton className="h-8 w-56 mb-2" />
          <Skeleton className="h-4 w-40" />
        </div>
      </div>
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-28 rounded-2xl" />
        ))}
      </div>
      <div className="grid gap-4 grid-cols-1 lg:grid-cols-2">
        <Skeleton className="h-80 rounded-2xl" />
        <Skeleton className="h-80 rounded-2xl" />
      </div>
    </div>
  )
}

export function AttendanceReport() {
  const { t } = useTranslation()
  const today = new Date().toISOString().slice(0, 10)
  const firstOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().slice(0, 10)

  const [dateFrom, setDateFrom] = useState(firstOfMonth)
  const [dateTo, setDateTo] = useState(today)
  const [params, setParams] = useState<{ date_from?: string; date_to?: string }>({ date_from: firstOfMonth, date_to: today })

  const { data: report, isLoading, isError, refetch } = useAttendanceReport(params)

  const handleRefresh = () => {
    setParams({ date_from: dateFrom, date_to: dateTo })
  }

  if (isLoading) return <LoadingSkeleton />

  if (isError || !report) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center justify-center h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-rose-500 to-pink-600 flex items-center justify-center shadow-lg shadow-rose-500/20 ring-1 ring-white/10">
            <AlertCircle className="h-8 w-8 text-white" />
          </div>
          <p className="text-lg font-semibold">{t("attendanceReport.failedToLoad")}</p>
          <p className="text-sm text-muted-foreground">{t("attendanceReport.failedDescription")}</p>
          <Button onClick={() => refetch()} className="rounded-xl mt-2">
            <RefreshCw className="h-4 w-4 mr-2" />
            {t("attendanceReport.retry")}
          </Button>
        </div>
      </motion.div>
    )
  }

  const hasData = report.total_students !== undefined && report.total_students > 0

  if (!hasData) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 pb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/20 ring-1 ring-white/10">
                <Users className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                  {t("attendanceReport.title")}
                </h1>
                <p className="text-sm text-muted-foreground">{t("attendanceReport.subtitle")}</p>
              </div>
            </div>
          </div>
        </div>
        <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
          <Users className="h-16 w-16 mb-4 opacity-20" />
          <p className="text-lg font-medium">{t("attendanceReport.noData")}</p>
          <p className="text-sm mt-1">{t("attendanceReport.noDataDescription")}</p>
        </div>
      </motion.div>
    )
  }

  const pieData = [
    { name: t("attendanceReport.present"), value: report.present || 0 },
    { name: t("attendanceReport.absent"), value: report.absent || 0 },
    { name: t("attendanceReport.late"), value: report.late || 0 },
    { name: t("attendanceReport.excused"), value: report.excused || 0 },
  ].filter((d) => d.value > 0)

  const totalStudents = report.total_students ?? 0
  const present = report.present ?? 0
  const absent = report.absent ?? 0
  const late = report.late ?? 0
  const excused = report.excused ?? 0
  const attendancePercentage = report.attendance_percentage ?? 0
  const dailyTrend = report.daily_trend ?? []
  const monthlyTrend = report.monthly_trend ?? []
  const byGroup = report.by_group ?? []
  const byStudent = report.by_student ?? []

  const topStudents = [...byStudent].sort((a, b) => b.percentage - a.percentage).slice(0, 10)

  const kpiCards = [
    { label: t("attendanceReport.totalStudents"), value: totalStudents, icon: Users, gradient: "from-emerald-500 to-emerald-600", shadow: "shadow-emerald-500/20" },
    { label: t("attendanceReport.present"), value: present, icon: CheckCircle2, gradient: "from-blue-500 to-cyan-600", shadow: "shadow-blue-500/20" },
    { label: t("attendanceReport.absent"), value: absent, icon: XCircle, gradient: "from-rose-500 to-pink-600", shadow: "shadow-rose-500/20" },
    { label: t("attendanceReport.late"), value: late, icon: Clock, gradient: "from-amber-500 to-orange-600", shadow: "shadow-amber-500/20" },
    { label: t("attendanceReport.excused"), value: excused, icon: AlertCircle, gradient: "from-purple-500 to-violet-600", shadow: "shadow-purple-500/20" },
  ]

  const lateExcused = late + excused

  const statsRowCards = [
    { label: t("attendanceReport.totalStudents"), value: totalStudents, gradient: "from-emerald-500 to-teal-600", shadow: "shadow-emerald-500/20" },
    { label: t("attendanceReport.present"), value: present, gradient: "from-blue-500 to-cyan-600", shadow: "shadow-blue-500/20" },
    { label: t("attendanceReport.absent"), value: absent, gradient: "from-rose-500 to-pink-600", shadow: "shadow-rose-500/20" },
    { label: t("attendanceReport.lateExcused"), value: lateExcused, gradient: "from-amber-500 to-orange-600", shadow: "shadow-amber-500/20" },
  ]

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 pb-8">
      {/* Header */}
      <motion.div variants={fadeUp} initial="hidden" animate="visible" className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/20 ring-1 ring-white/10">
              <Users className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                Attendance Report
              </h1>
              <p className="text-sm text-muted-foreground">Track and analyze student attendance</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="rounded-xl text-xs">
            <FileText className="h-3.5 w-3.5 mr-1.5" />
            {t("attendanceReport.exportPdf")}
          </Button>
          <Button variant="outline" size="sm" className="rounded-xl text-xs">
            <Download className="h-3.5 w-3.5 mr-1.5" />
            {t("attendanceReport.exportExcel")}
          </Button>
        </div>
      </motion.div>

      {/* Date Range Filter */}
      <motion.div variants={fadeUp} initial="hidden" animate="visible" className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 bg-card/50 backdrop-blur-sm rounded-2xl border p-3 shadow-sm">
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-muted-foreground shrink-0" />
          <span className="text-xs text-muted-foreground font-medium">{t("attendanceReport.from")}</span>
          <Input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="rounded-xl h-9 text-xs w-36"
          />
          <span className="text-xs text-muted-foreground font-medium">{t("attendanceReport.to")}</span>
          <Input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="rounded-xl h-9 text-xs w-36"
          />
        </div>
        <Button size="sm" className="rounded-xl text-xs" onClick={handleRefresh}>
          <RefreshCw className="h-3.5 w-3.5 mr-1.5" />
          {t("attendanceReport.refresh")}
        </Button>
      </motion.div>

      {/* KPI Stat Cards */}
      <motion.div variants={containerVariants} initial="hidden" animate="visible" className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {kpiCards.map((card, idx) => (
          <motion.div key={card.label} custom={idx} variants={statCardVariants} whileHover="hover">
            <Card className={`relative overflow-hidden rounded-2xl border-0 bg-gradient-to-br ${card.gradient} text-white shadow-xl ${card.shadow}`}>
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className="h-10 w-10 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-sm">
                    <card.icon className="h-5 w-5" />
                  </div>
                </div>
                <p className="text-sm opacity-80 font-medium">{card.label}</p>
                <p className="text-2xl font-bold mt-1">
                  <AnimatedCounter value={card.value} />
                </p>
              </CardContent>
              <div className="absolute -bottom-4 -right-4 h-24 w-24 rounded-full bg-white/5" />
              <div className="absolute -bottom-8 -right-8 h-32 w-32 rounded-full bg-white/5" />
            </Card>
          </motion.div>
        ))}
      </motion.div>

      {/* Circular Progress + Stats Row */}
      <div className="grid gap-4 grid-cols-1 lg:grid-cols-5">
        {/* Circular Progress */}
        <motion.div variants={fadeUp} initial="hidden" animate="visible" className="lg:col-span-2">
          <Card className="rounded-2xl border bg-card/50 backdrop-blur-sm shadow-sm overflow-hidden">
            <CardContent className="p-6 flex flex-col items-center">
              <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">{t("attendanceReport.overallAttendance")}</h3>
              <AttendanceCircularProgress percentage={attendancePercentage} />
            </CardContent>
          </Card>
        </motion.div>

        {/* Stats Row */}
        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="lg:col-span-3 grid gap-3 grid-cols-2 sm:grid-cols-4 content-start">
          {statsRowCards.map((card, idx) => (
            <motion.div key={card.label} custom={idx} variants={statCardVariants} whileHover="hover">
              <Card className={`relative overflow-hidden rounded-2xl border-0 bg-gradient-to-br ${card.gradient} text-white shadow-xl ${card.shadow}`}>
                <CardContent className="p-4">
                  <p className="text-xs opacity-80 font-medium mb-1">{card.label}</p>
                  <p className="text-xl font-bold">
                    <AnimatedCounter value={card.value} />
                  </p>
                </CardContent>
                <div className="absolute -bottom-4 -right-4 h-16 w-16 rounded-full bg-white/5" />
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </div>

      {/* Charts Row 1: Daily Trend + Monthly Trend */}
      <div className="grid gap-4 grid-cols-1 lg:grid-cols-2">
        {/* Daily Trend Line Chart */}
        <motion.div variants={cardVariants} initial="hidden" animate="visible" whileHover="hover">
          <Card className="rounded-2xl border bg-card/50 backdrop-blur-sm shadow-sm overflow-hidden">
            <CardContent className="p-6">
              <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">{t("attendanceReport.dailyTrend")}</h3>
              {dailyTrend.length > 0 ? (
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={dailyTrend} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                      <defs>
                        <linearGradient id="dailyGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.4} />
                      <XAxis dataKey="date" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} stroke="hsl(var(--muted-foreground))" opacity={0.6} />
                      <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} stroke="hsl(var(--muted-foreground))" opacity={0.6} domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
                      <Tooltip content={<CustomTooltip />} />
                      <Area type="monotone" dataKey="percentage" name="Percentage" stroke="#3b82f6" strokeWidth={2} fill="url(#dailyGradient)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-72 flex items-center justify-center text-muted-foreground text-sm">{t("attendanceReport.noDailyTrend")}</div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Monthly Trend Bar Chart */}
        <motion.div variants={cardVariants} initial="hidden" animate="visible" whileHover="hover">
          <Card className="rounded-2xl border bg-card/50 backdrop-blur-sm shadow-sm overflow-hidden">
            <CardContent className="p-6">
              <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">{t("attendanceReport.monthlyTrend")}</h3>
              {monthlyTrend.length > 0 ? (
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={monthlyTrend} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.4} />
                      <XAxis dataKey="month" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} stroke="hsl(var(--muted-foreground))" opacity={0.6} />
                      <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} stroke="hsl(var(--muted-foreground))" opacity={0.6} domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar dataKey="percentage" name="Percentage" radius={[6, 6, 0, 0]} maxBarSize={40}>
                        {monthlyTrend.map((_, idx) => (
                          <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-72 flex items-center justify-center text-muted-foreground text-sm">{t("attendanceReport.noMonthlyTrend")}</div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Charts Row 2: Pie Chart + By Group Bar Chart */}
      <div className="grid gap-4 grid-cols-1 lg:grid-cols-2">
        {/* Pie Chart */}
        <motion.div variants={cardVariants} initial="hidden" animate="visible" whileHover="hover">
          <Card className="rounded-2xl border bg-card/50 backdrop-blur-sm shadow-sm overflow-hidden">
            <CardContent className="p-6">
              <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">{t("attendanceReport.breakdown")}</h3>
              {pieData.length > 0 ? (
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={65}
                        outerRadius={95}
                        paddingAngle={4}
                        dataKey="value"
                        strokeWidth={2}
                        stroke="hsl(var(--background))"
                      >
                        {pieData.map((_, idx) => (
                          <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomTooltip />} />
                      <Legend
                        verticalAlign="bottom"
                        iconType="circle"
                        iconSize={8}
                        formatter={(value: string) => <span className="text-xs text-muted-foreground">{value}</span>}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-72 flex items-center justify-center text-muted-foreground text-sm">{t("attendanceReport.noBreakdown")}</div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* By Group Bar Chart */}
        <motion.div variants={cardVariants} initial="hidden" animate="visible" whileHover="hover">
          <Card className="rounded-2xl border bg-card/50 backdrop-blur-sm shadow-sm overflow-hidden">
            <CardContent className="p-6">
              <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">{t("attendanceReport.byGroup")}</h3>
              {byGroup.length > 0 ? (
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={byGroup} layout="vertical" margin={{ top: 5, right: 20, left: 5, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.4} />
                      <XAxis type="number" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} stroke="hsl(var(--muted-foreground))" opacity={0.6} domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
                      <YAxis type="category" dataKey="group" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} stroke="hsl(var(--muted-foreground))" opacity={0.6} width={90} />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar dataKey="percentage" name="Percentage" radius={[0, 6, 6, 0]} maxBarSize={20}>
                        {byGroup.map((_, idx) => (
                          <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-72 flex items-center justify-center text-muted-foreground text-sm">{t("attendanceReport.noGroup")}</div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Students Table */}
      <motion.div variants={fadeUp} initial="hidden" animate="visible">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">{t("attendanceReport.topStudents")}</h2>
          <Badge variant="outline" className="rounded-full text-xs px-2.5 py-0.5">
            {t("attendanceReport.top10")}
          </Badge>
        </div>
        <div className="rounded-2xl border bg-card/50 backdrop-blur-sm overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/30">
                  <th className="text-left p-3 font-medium text-muted-foreground text-xs uppercase tracking-wider">{t("attendanceTable.headerNumber")}</th>
                  <th className="text-left p-3 font-medium text-muted-foreground text-xs uppercase tracking-wider">{t("attendanceTable.headerStudent")}</th>
                  <th className="text-left p-3 font-medium text-muted-foreground text-xs uppercase tracking-wider">{t("attendanceTable.headerPresent")}</th>
                  <th className="text-left p-3 font-medium text-muted-foreground text-xs uppercase tracking-wider">{t("attendanceTable.headerTotal")}</th>
                  <th className="text-left p-3 font-medium text-muted-foreground text-xs uppercase tracking-wider">{t("attendanceTable.headerPercentage")}</th>
                </tr>
              </thead>
              <tbody>
                {topStudents.length > 0 ? (
                  topStudents.map((student, idx) => (
                    <motion.tr
                      key={student.student}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className="border-b last:border-0 hover:bg-muted/30 transition-colors"
                    >
                      <td className="p-3 text-muted-foreground text-xs">{idx + 1}</td>
                      <td className="p-3 font-medium">{student.student}</td>
                      <td className="p-3">{student.present}</td>
                      <td className="p-3">{student.total}</td>
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <div className="h-2 w-20 rounded-full bg-muted overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                student.percentage >= 80 ? "bg-emerald-500" :
                                student.percentage >= 60 ? "bg-amber-500" :
                                "bg-rose-500"
                              }`}
                              style={{ width: `${student.percentage}%` }}
                            />
                          </div>
                          <span className="text-xs font-medium">{Math.round(student.percentage)}%</span>
                        </div>
                      </td>
                    </motion.tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-muted-foreground">
                      <div className="flex flex-col items-center gap-2">
                        <Users className="h-8 w-8 opacity-30" />
                        <p>{t("attendanceReport.noStudentData")}</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
