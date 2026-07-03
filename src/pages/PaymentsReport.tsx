import { useState } from "react"
import { useTranslation } from "react-i18next"
import { motion } from "framer-motion"
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  Area, AreaChart,
} from "recharts"
import {
  DollarSign, TrendingUp, Gift, AlertTriangle, Users, Download,
  Calendar, FileText, Wallet, CreditCard, Banknote, Loader2,
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Input } from "@/components/ui/input"
import { usePaymentsReport } from "@/hooks/useReports"
import { cn } from "@/utils/cn"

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

const chartVariants = {
  hidden: { opacity: 0, y: 24, scale: 0.97 },
  visible: {
    opacity: 1, y: 0, scale: 1,
    transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] as const },
  },
}

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1, y: 0,
    transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] as const },
  },
}

function formatCurrency(value: number | undefined | null): string {
  if (value == null) return "TJS 0"
  const num = typeof value === "string" ? parseFloat(value) : value
  return new Intl.NumberFormat("ru-RU", {
    style: "currency", currency: "TJS",
    minimumFractionDigits: 0, maximumFractionDigits: 0,
  }).format(num).replace("TJS", "TJS ")
}

const PAYMENT_METHOD_COLORS = {
  cash: "#10b981",
  card: "#3b82f6",
  bank: "#8b5cf6",
}

const CHART_COLORS = ["#10b981", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"]

const skeleton = (className: string) => <Skeleton className={cn("animate-pulse rounded-xl bg-muted", className)} />

function KpiSkeleton() {
  return (
    <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      {Array.from({ length: 6 }).map((_, i) => (
        <Card key={i} className="rounded-2xl border-0 overflow-hidden">
          <CardContent className="p-5 space-y-3">
            {skeleton("h-10 w-10 rounded-xl")}
            {skeleton("h-3 w-24")}
            {skeleton("h-7 w-28")}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

function ChartSkeleton({ className }: { className?: string }) {
  return (
    <Card className={cn("rounded-2xl border bg-card/50 backdrop-blur-sm", className)}>
      <CardContent className="p-6">
        {skeleton("h-5 w-40 mb-4")}
        {skeleton("h-64 w-full")}
      </CardContent>
    </Card>
  )
}

function AnimatedCounter({ value, prefix = "", suffix = "" }: { value: number; prefix?: string; suffix?: string }) {
  const display = (() => {
    if (value >= 1_000_000) return prefix + (value / 1_000_000).toFixed(1) + "M" + suffix
    if (value >= 1_000) return prefix + (value / 1_000).toFixed(1) + "K" + suffix
    return prefix + value.toLocaleString() + suffix
  })()
  return <span>{display}</span>
}

export function PaymentsReport() {
  const { t } = useTranslation()
  const [dateFrom, setDateFrom] = useState("")
  const [dateTo, setDateTo] = useState("")

  const { data: report, isLoading } = usePaymentsReport(
    dateFrom || dateTo ? { date_from: dateFrom || undefined, date_to: dateTo || undefined } : undefined
  )

  const hasData = report && (report.total_revenue != null || (report.by_method && report.by_method.length > 0))

  if (isLoading) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 pb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {skeleton("h-12 w-12 rounded-2xl")}
            <div className="space-y-2">
              {skeleton("h-7 w-48")}
              {skeleton("h-4 w-32")}
            </div>
          </div>
          <div className="flex gap-2">
            {skeleton("h-9 w-28 rounded-xl")}
            {skeleton("h-9 w-28 rounded-xl")}
          </div>
        </div>
        <KpiSkeleton />
        <div className="grid gap-6 grid-cols-1 lg:grid-cols-2">
          <ChartSkeleton />
          <ChartSkeleton />
        </div>
        <div className="grid gap-6 grid-cols-1 lg:grid-cols-3">
          <ChartSkeleton />
          <ChartSkeleton />
          <ChartSkeleton />
        </div>
      </motion.div>
    )
  }

  if (!hasData) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 pb-8">
        <motion.div variants={fadeUp} initial="hidden" animate="visible" className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3 mb-1">
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/20 ring-1 ring-white/10">
              <DollarSign className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                {t("paymentsReport.title")}
              </h1>
              <p className="text-sm text-muted-foreground">{t("paymentsReport.subtitle")}</p>
            </div>
          </div>
        </motion.div>
        <motion.div variants={fadeUp} initial="hidden" animate="visible" className="flex flex-col items-center justify-center py-20 text-muted-foreground">
          <DollarSign className="h-16 w-16 mb-4 opacity-20" />
          <h3 className="text-lg font-semibold mb-1">{t("paymentsReport.noData")}</h3>
          <p className="text-sm">{t("paymentsReport.noDataDescription")}</p>
        </motion.div>
      </motion.div>
    )
  }

  const totalRevenue = report?.total_revenue ?? 0
  const monthlyRevenue = report?.monthly_revenue ?? 0
  const totalDiscounts = report?.total_discounts ?? 0
  const outstandingDebts = report?.outstanding_debts ?? 0
  const paidStudents = report?.paid_students ?? 0
  const unpaidStudents = report?.unpaid_students ?? 0

  const revenueByMonth = report?.revenue_by_month ?? []
  const revenueByGroup = report?.revenue_by_group ?? []
  const revenueByCourse = report?.revenue_by_course ?? []
  const byMethod = report?.by_method ?? []
  const debtDistribution = report?.debt_distribution ?? []

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 pb-8">
      {/* Header */}
      <motion.div variants={fadeUp} initial="hidden" animate="visible" className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3 mb-1">
          <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/20 ring-1 ring-white/10">
            <DollarSign className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
              Payments Report
            </h1>
            <p className="text-sm text-muted-foreground">Premium finance analytics overview</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 bg-card/50 backdrop-blur-sm rounded-xl border px-3 py-1.5">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <Input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="h-8 w-36 border-0 p-0 text-xs bg-transparent"
              placeholder={t("paymentsReport.from")}
            />
            <span className="text-muted-foreground text-xs">-</span>
            <Input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="h-8 w-36 border-0 p-0 text-xs bg-transparent"
              placeholder={t("paymentsReport.to")}
            />
          </div>
          <Button variant="outline" size="sm" className="rounded-xl text-xs">
            <Download className="h-3.5 w-3.5 mr-1.5" />
            {t("paymentsReport.exportPdf")}
          </Button>
          <Button variant="outline" size="sm" className="rounded-xl text-xs">
            <FileText className="h-3.5 w-3.5 mr-1.5" />
            {t("paymentsReport.exportExcel")}
          </Button>
        </div>
      </motion.div>

      {/* KPI Cards */}
      <motion.div variants={containerVariants} initial="hidden" animate="visible" className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <motion.div custom={0} variants={statCardVariants} whileHover={{ y: -4, transition: { duration: 0.25 } }}>
          <Card className="relative overflow-hidden rounded-2xl border-0 bg-gradient-to-br from-emerald-500 to-emerald-600 text-white shadow-xl shadow-emerald-500/20">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="h-10 w-10 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-sm">
                  <DollarSign className="h-5 w-5" />
                </div>
              </div>
              <p className="text-sm opacity-80 font-medium">{t("paymentsReport.totalRevenue")}</p>
              <p className="text-2xl font-bold mt-1">
                <AnimatedCounter value={totalRevenue} prefix="TJS " />
              </p>
            </CardContent>
            <div className="absolute -bottom-4 -right-4 h-24 w-24 rounded-full bg-white/5" />
            <div className="absolute -bottom-8 -right-8 h-32 w-32 rounded-full bg-white/5" />
          </Card>
        </motion.div>

        <motion.div custom={1} variants={statCardVariants} whileHover={{ y: -4, transition: { duration: 0.25 } }}>
          <Card className="relative overflow-hidden rounded-2xl border-0 bg-gradient-to-br from-blue-500 to-cyan-600 text-white shadow-xl shadow-blue-500/20">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="h-10 w-10 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-sm">
                  <TrendingUp className="h-5 w-5" />
                </div>
              </div>
              <p className="text-sm opacity-80 font-medium">{t("paymentsReport.monthlyRevenue")}</p>
              <p className="text-2xl font-bold mt-1">
                <AnimatedCounter value={monthlyRevenue} prefix="TJS " />
              </p>
            </CardContent>
            <div className="absolute -bottom-4 -right-4 h-24 w-24 rounded-full bg-white/5" />
            <div className="absolute -bottom-8 -right-8 h-32 w-32 rounded-full bg-white/5" />
          </Card>
        </motion.div>

        <motion.div custom={2} variants={statCardVariants} whileHover={{ y: -4, transition: { duration: 0.25 } }}>
          <Card className="relative overflow-hidden rounded-2xl border-0 bg-gradient-to-br from-purple-500 to-violet-600 text-white shadow-xl shadow-purple-500/20">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="h-10 w-10 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-sm">
                  <Gift className="h-5 w-5" />
                </div>
              </div>
              <p className="text-sm opacity-80 font-medium">{t("paymentsReport.discountsGiven")}</p>
              <p className="text-2xl font-bold mt-1">
                <AnimatedCounter value={totalDiscounts} prefix="TJS " />
              </p>
            </CardContent>
            <div className="absolute -bottom-4 -right-4 h-24 w-24 rounded-full bg-white/5" />
            <div className="absolute -bottom-8 -right-8 h-32 w-32 rounded-full bg-white/5" />
          </Card>
        </motion.div>

        <motion.div custom={3} variants={statCardVariants} whileHover={{ y: -4, transition: { duration: 0.25 } }}>
          <Card className="relative overflow-hidden rounded-2xl border-0 bg-gradient-to-br from-rose-500 to-red-600 text-white shadow-xl shadow-rose-500/20">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="h-10 w-10 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-sm">
                  <AlertTriangle className="h-5 w-5" />
                </div>
              </div>
              <p className="text-sm opacity-80 font-medium">{t("paymentsReport.outstandingDebts")}</p>
              <p className="text-2xl font-bold mt-1">
                <AnimatedCounter value={outstandingDebts} prefix="TJS " />
              </p>
            </CardContent>
            <div className="absolute -bottom-4 -right-4 h-24 w-24 rounded-full bg-white/5" />
            <div className="absolute -bottom-8 -right-8 h-32 w-32 rounded-full bg-white/5" />
          </Card>
        </motion.div>

        <motion.div custom={4} variants={statCardVariants} whileHover={{ y: -4, transition: { duration: 0.25 } }}>
          <Card className="relative overflow-hidden rounded-2xl border-0 bg-gradient-to-br from-emerald-500 to-green-600 text-white shadow-xl shadow-emerald-500/20">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="h-10 w-10 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-sm">
                  <Users className="h-5 w-5" />
                </div>
              </div>
              <p className="text-sm opacity-80 font-medium">{t("paymentsReport.paidStudents")}</p>
              <p className="text-2xl font-bold mt-1">{paidStudents}</p>
            </CardContent>
            <div className="absolute -bottom-4 -right-4 h-24 w-24 rounded-full bg-white/5" />
            <div className="absolute -bottom-8 -right-8 h-32 w-32 rounded-full bg-white/5" />
          </Card>
        </motion.div>

        <motion.div custom={5} variants={statCardVariants} whileHover={{ y: -4, transition: { duration: 0.25 } }}>
          <Card className="relative overflow-hidden rounded-2xl border-0 bg-gradient-to-br from-rose-500 to-pink-600 text-white shadow-xl shadow-rose-500/20">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="h-10 w-10 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-sm">
                  <Users className="h-5 w-5" />
                </div>
              </div>
              <p className="text-sm opacity-80 font-medium">{t("paymentsReport.unpaidStudents")}</p>
              <p className="text-2xl font-bold mt-1">{unpaidStudents}</p>
            </CardContent>
            <div className="absolute -bottom-4 -right-4 h-24 w-24 rounded-full bg-white/5" />
            <div className="absolute -bottom-8 -right-8 h-32 w-32 rounded-full bg-white/5" />
          </Card>
        </motion.div>
      </motion.div>

      {/* Revenue by Month */}
      <motion.div variants={chartVariants} initial="hidden" animate="visible">
        <Card className="rounded-2xl border bg-card/50 backdrop-blur-sm shadow-sm overflow-hidden">
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-emerald-500" />
              {t("paymentsReport.revenueByMonth")}
            </h3>
            {revenueByMonth.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                <TrendingUp className="h-10 w-10 mb-2 opacity-30" />
                <p className="text-sm">{t("paymentsReport.noMonthlyRevenue")}</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={320}>
                <AreaChart data={revenueByMonth} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" strokeOpacity={0.4} />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" strokeOpacity={0.5} />
                  <YAxis tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" strokeOpacity={0.5} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "12px",
                      fontSize: "13px",
                    }}
                    formatter={(val: any) => [formatCurrency(val ?? 0), t("paymentsReport.revenue")]}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#10b981"
                    strokeWidth={2}
                    fill="url(#revenueGradient)"
                    dot={{ fill: "#10b981", stroke: "white", strokeWidth: 2, r: 4 }}
                    activeDot={{ fill: "#10b981", stroke: "white", strokeWidth: 2, r: 6 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Revenue by Group & Revenue by Course */}
      <div className="grid gap-6 grid-cols-1 lg:grid-cols-2">
        <motion.div variants={chartVariants} initial="hidden" animate="visible">
          <Card className="rounded-2xl border bg-card/50 backdrop-blur-sm shadow-sm overflow-hidden">
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Users className="h-5 w-5 text-blue-500" />
                {t("paymentsReport.revenueByGroup")}
              </h3>
              {revenueByGroup.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  <Users className="h-10 w-10 mb-2 opacity-30" />
                  <p className="text-sm">{t("paymentsReport.noGroupRevenue")}</p>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={320}>
                  <BarChart data={revenueByGroup} layout="vertical" margin={{ top: 5, right: 20, left: 60, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" strokeOpacity={0.4} horizontal={false} />
                    <XAxis type="number" tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" strokeOpacity={0.5} />
                    <YAxis type="category" dataKey="group" tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" strokeOpacity={0.5} width={80} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "12px",
                        fontSize: "13px",
                      }}
                      formatter={(val: any) => [formatCurrency(val ?? 0), t("paymentsReport.revenue")]}
                    />
                    <Bar dataKey="revenue" radius={[0, 6, 6, 0]} maxBarSize={24}>
                      {revenueByGroup.map((_, idx) => (
                        <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={chartVariants} initial="hidden" animate="visible">
          <Card className="rounded-2xl border bg-card/50 backdrop-blur-sm shadow-sm overflow-hidden">
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <FileText className="h-5 w-5 text-purple-500" />
                {t("paymentsReport.revenueByCourse")}
              </h3>
              {revenueByCourse.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  <FileText className="h-10 w-10 mb-2 opacity-30" />
                  <p className="text-sm">{t("paymentsReport.noCourseRevenue")}</p>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={320}>
                  <BarChart data={revenueByCourse} margin={{ top: 10, right: 10, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" strokeOpacity={0.4} vertical={false} />
                    <XAxis dataKey="course" tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" strokeOpacity={0.5} />
                    <YAxis tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" strokeOpacity={0.5} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "12px",
                        fontSize: "13px",
                      }}
                      formatter={(val: any) => [formatCurrency(val ?? 0), t("paymentsReport.revenue")]}
                    />
                    <Bar dataKey="revenue" radius={[6, 6, 0, 0]} maxBarSize={40}>
                      {revenueByCourse.map((_, idx) => (
                        <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Payment Methods & Debt Distribution */}
      <div className="grid gap-6 grid-cols-1 lg:grid-cols-2">
        <motion.div variants={chartVariants} initial="hidden" animate="visible">
          <Card className="rounded-2xl border bg-card/50 backdrop-blur-sm shadow-sm overflow-hidden">
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Wallet className="h-5 w-5 text-emerald-500" />
                {t("paymentsReport.paymentMethods")}
              </h3>
              {byMethod.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  <Wallet className="h-10 w-10 mb-2 opacity-30" />
                  <p className="text-sm">{t("paymentsReport.noPaymentMethodData")}</p>
                </div>
              ) : (
                <div className="flex flex-col items-center">
                  <ResponsiveContainer width="100%" height={260}>
                    <PieChart>
                      <Pie
                        data={byMethod}
                        dataKey="total"
                        nameKey="method"
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={3}
                        stroke="none"
                      >
                        {byMethod.map((entry) => {
                          const key = entry.method.toLowerCase()
                          const color = PAYMENT_METHOD_COLORS[key as keyof typeof PAYMENT_METHOD_COLORS] || "#6b7280"
                          return <Cell key={entry.method} fill={color} />
                        })}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "12px",
                          fontSize: "13px",
                        }}
                        formatter={(val: any, name: any) => [formatCurrency(val ?? 0), name]}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="flex flex-wrap items-center justify-center gap-4 mt-2">
                    {byMethod.map((entry) => {
                      const key = entry.method.toLowerCase()
                      const color = PAYMENT_METHOD_COLORS[key as keyof typeof PAYMENT_METHOD_COLORS] || "#6b7280"
                      const Icon = key === "cash" ? Banknote : key === "card" ? CreditCard : Wallet
                      return (
                        <div key={entry.method} className="flex items-center gap-1.5 text-xs">
                          <div className="h-3 w-3 rounded-full" style={{ backgroundColor: color }} />
                          <Icon className="h-3.5 w-3.5 text-muted-foreground" />
                          <span className="capitalize">{entry.method}</span>
                          <span className="text-muted-foreground">({entry.count})</span>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={chartVariants} initial="hidden" animate="visible">
          <Card className="rounded-2xl border bg-card/50 backdrop-blur-sm shadow-sm overflow-hidden">
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-rose-500" />
                {t("paymentsReport.debtDistribution")}
              </h3>
              {debtDistribution.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  <AlertTriangle className="h-10 w-10 mb-2 opacity-30" />
                  <p className="text-sm">{t("paymentsReport.noDebtData")}</p>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={320}>
                  <BarChart data={debtDistribution} margin={{ top: 10, right: 10, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" strokeOpacity={0.4} vertical={false} />
                    <XAxis dataKey="range" tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" strokeOpacity={0.5} />
                    <YAxis tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" strokeOpacity={0.5} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "12px",
                        fontSize: "13px",
                      }}
                      formatter={(val: any) => [val ?? 0, t("paymentsReport.students")]}
                    />
                    <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={40}>
                      {debtDistribution.map((_, idx) => (
                        <Cell
                          key={idx}
                          fill={idx >= debtDistribution.length - 1 ? "#ef4444" : idx >= debtDistribution.length - 2 ? "#f59e0b" : "#10b981"}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  )
}
