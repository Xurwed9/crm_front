import { useState, useMemo } from "react"
import { motion } from "framer-motion"
import { useNavigate } from "react-router-dom"
import { useTranslation } from "react-i18next"
import {
  Plus, DollarSign, TrendingUp, FileText, Gift, Users, AlertTriangle,
  Loader2, ArrowRight, Search, CreditCard, Calendar,
  Banknote, Wallet,
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { useDebts, usePayments } from "@/hooks/useFinance"
import type { Debt, Payment } from "@/types/finance"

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

function formatCurrency(value: string | number) {
  const num = typeof value === "string" ? parseFloat(value) : value
  return new Intl.NumberFormat("ru-RU", { style: "currency", currency: "TJS", minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(num).replace("TJS", "TJS ")
}

function getPaymentMethodIcon(method: string) {
  switch (method) {
    case "cash": return <Banknote className="h-4 w-4" />
    case "card": return <CreditCard className="h-4 w-4" />
    case "bank": return <Wallet className="h-4 w-4" />
    default: return <DollarSign className="h-4 w-4" />
  }
}

function getStatusBadge(status: string) {
  const styles: Record<string, string> = {
    paid: "bg-emerald-500/10 text-emerald-600 border-emerald-200",
    partial: "bg-amber-500/10 text-amber-600 border-amber-200",
    unpaid: "bg-red-500/10 text-red-600 border-red-200",
    overdue: "bg-rose-500/10 text-rose-600 border-rose-200",
  }
  return styles[status] || "bg-gray-500/10 text-gray-600 border-gray-200"
}

function getDebtStatus(remaining: number): { label: string; color: string } {
  if (remaining <= 0) return { label: "Paid", color: "bg-emerald-500/10 text-emerald-600 border-emerald-200" }
  return { label: "Debt", color: "bg-rose-500/10 text-rose-600 border-rose-200" }
}

function AnimatedCounter({ value, prefix = "", suffix = "" }: { value: number; prefix?: string; suffix?: string }) {
  const display = useMemo(() => {
    if (value >= 1_000_000) return prefix + (value / 1_000_000).toFixed(1) + "M" + suffix
    if (value >= 1_000) return prefix + (value / 1_000).toFixed(1) + "K" + suffix
    return prefix + value.toLocaleString() + suffix
  }, [value, prefix, suffix])
  return <span>{display}</span>
}

export function FinanceDashboard() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [search, setSearch] = useState("")
  const [period, setPeriod] = useState<"all" | "month" | "quarter" | "year">("all")

  const { data: debtsData, isLoading: debtsLoading } = useDebts({ search: search || undefined })
  const { data: paymentsData, isLoading: paymentsLoading } = usePayments({ search: search || undefined })

  const debts = debtsData?.results || []
  const payments = paymentsData?.results || []

  const stats = useMemo(() => {
    const totalIncome = payments.reduce((sum, p) => sum + parseFloat(p.amount || "0"), 0)
    const totalDiscounts = payments.reduce((sum, p) => sum + parseFloat(p.discount || "0"), 0)
    const outstandingDebts = debts.reduce((sum, d) => sum + parseFloat(d.remaining || "0"), 0)
    const studentsPaid = debts.filter((d) => parseFloat(d.remaining) <= 0).length
    const studentsWithDebt = debts.filter((d) => parseFloat(d.remaining) > 0).length

    const now = new Date()
    const monthPayments = payments.filter((p) => {
      const d = new Date(p.paid_date)
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
    })
    const monthlyIncome = monthPayments.reduce((sum, p) => sum + parseFloat(p.amount || "0"), 0)

    return { totalIncome, monthlyIncome, outstandingDebts, totalDiscounts, studentsPaid, studentsWithDebt }
  }, [payments, debts])

  const recentPayments = useMemo(() => {
    return [...payments].sort((a, b) => new Date(b.paid_date).getTime() - new Date(a.paid_date).getTime()).slice(0, 5)
  }, [payments])

  if (debtsLoading && paymentsLoading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">{t("finance.loading")}</p>
        </div>
      </div>
    )
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 pb-8">
      {/* Header */}
      <motion.div variants={fadeUp} initial="hidden" animate="visible" className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/20 ring-1 ring-white/10">
              <DollarSign className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                {t("finance.title")}
              </h1>
              <p className="text-sm text-muted-foreground">{t("finance.subtitle")}</p>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => navigate("/finance/payments/new")} className="rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 shadow-lg shadow-emerald-500/20">
            <Plus className="h-4 w-4 mr-2" />
            {t("finance.newPayment")}
          </Button>
        </div>
      </motion.div>

      {/* Stats Cards */}
      <motion.div variants={containerVariants} initial="hidden" animate="visible" className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <motion.div custom={0} variants={statCardVariants} whileHover="hover">
          <Card className="relative overflow-hidden rounded-2xl border-0 bg-gradient-to-br from-emerald-500 to-emerald-600 text-white shadow-xl shadow-emerald-500/20">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="h-10 w-10 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-sm">
                  <DollarSign className="h-5 w-5" />
                </div>
              </div>
              <p className="text-sm opacity-80 font-medium">{t("finance.totalIncome")}</p>
              <p className="text-2xl font-bold mt-1">
                <AnimatedCounter value={stats.totalIncome} prefix="TJS " />
              </p>
            </CardContent>
            <div className="absolute -bottom-4 -right-4 h-24 w-24 rounded-full bg-white/5" />
            <div className="absolute -bottom-8 -right-8 h-32 w-32 rounded-full bg-white/5" />
          </Card>
        </motion.div>

        <motion.div custom={1} variants={statCardVariants} whileHover="hover">
          <Card className="relative overflow-hidden rounded-2xl border-0 bg-gradient-to-br from-blue-500 to-cyan-600 text-white shadow-xl shadow-blue-500/20">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="h-10 w-10 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-sm">
                  <TrendingUp className="h-5 w-5" />
                </div>
              </div>
              <p className="text-sm opacity-80 font-medium">{t("finance.monthlyIncome")}</p>
              <p className="text-2xl font-bold mt-1">
                <AnimatedCounter value={stats.monthlyIncome} prefix="TJS " />
              </p>
            </CardContent>
            <div className="absolute -bottom-4 -right-4 h-24 w-24 rounded-full bg-white/5" />
            <div className="absolute -bottom-8 -right-8 h-32 w-32 rounded-full bg-white/5" />
          </Card>
        </motion.div>

        <motion.div custom={2} variants={statCardVariants} whileHover="hover">
          <Card className="relative overflow-hidden rounded-2xl border-0 bg-gradient-to-br from-rose-500 to-pink-600 text-white shadow-xl shadow-rose-500/20">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="h-10 w-10 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-sm">
                  <AlertTriangle className="h-5 w-5" />
                </div>
              </div>
              <p className="text-sm opacity-80 font-medium">{t("finance.outstandingDebts")}</p>
              <p className="text-2xl font-bold mt-1">
                <AnimatedCounter value={stats.outstandingDebts} prefix="TJS " />
              </p>
            </CardContent>
            <div className="absolute -bottom-4 -right-4 h-24 w-24 rounded-full bg-white/5" />
            <div className="absolute -bottom-8 -right-8 h-32 w-32 rounded-full bg-white/5" />
          </Card>
        </motion.div>

        <motion.div custom={3} variants={statCardVariants} whileHover="hover">
          <Card className="relative overflow-hidden rounded-2xl border-0 bg-gradient-to-br from-purple-500 to-violet-600 text-white shadow-xl shadow-purple-500/20">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="h-10 w-10 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-sm">
                  <Gift className="h-5 w-5" />
                </div>
              </div>
              <p className="text-sm opacity-80 font-medium">{t("finance.totalDiscounts")}</p>
              <p className="text-2xl font-bold mt-1">
                <AnimatedCounter value={stats.totalDiscounts} prefix="TJS " />
              </p>
            </CardContent>
            <div className="absolute -bottom-4 -right-4 h-24 w-24 rounded-full bg-white/5" />
            <div className="absolute -bottom-8 -right-8 h-32 w-32 rounded-full bg-white/5" />
          </Card>
        </motion.div>

        <motion.div custom={4} variants={statCardVariants} whileHover="hover">
          <Card className="relative overflow-hidden rounded-2xl border-0 bg-gradient-to-br from-emerald-500 to-green-600 text-white shadow-xl shadow-emerald-500/20">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="h-10 w-10 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-sm">
                  <Users className="h-5 w-5" />
                </div>
              </div>
              <p className="text-sm opacity-80 font-medium">{t("finance.studentsPaid")}</p>
              <p className="text-2xl font-bold mt-1">{stats.studentsPaid}</p>
            </CardContent>
            <div className="absolute -bottom-4 -right-4 h-24 w-24 rounded-full bg-white/5" />
            <div className="absolute -bottom-8 -right-8 h-32 w-32 rounded-full bg-white/5" />
          </Card>
        </motion.div>

        <motion.div custom={5} variants={statCardVariants} whileHover="hover">
          <Card className="relative overflow-hidden rounded-2xl border-0 bg-gradient-to-br from-rose-500 to-red-600 text-white shadow-xl shadow-rose-500/20">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="h-10 w-10 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-sm">
                  <AlertTriangle className="h-5 w-5" />
                </div>
              </div>
              <p className="text-sm opacity-80 font-medium">{t("finance.studentsWithDebt")}</p>
              <p className="text-2xl font-bold mt-1">{stats.studentsWithDebt}</p>
            </CardContent>
            <div className="absolute -bottom-4 -right-4 h-24 w-24 rounded-full bg-white/5" />
            <div className="absolute -bottom-8 -right-8 h-32 w-32 rounded-full bg-white/5" />
          </Card>
        </motion.div>
      </motion.div>

      {/* Quick Actions + Search */}
      <motion.div variants={fadeUp} initial="hidden" animate="visible" className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-card/50 backdrop-blur-sm rounded-2xl border p-3 shadow-sm">
        <div className="flex items-center gap-2 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder={t("finance.searchPlaceholder")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 rounded-xl h-9 text-sm"
            />
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="rounded-xl text-xs" onClick={() => navigate("/finance/debts")}>
            <FileText className="h-3.5 w-3.5 mr-1.5" />
            {t("finance.viewDebts")}
          </Button>
          <Button variant="outline" size="sm" className="rounded-xl text-xs" onClick={() => navigate("/finance/payments")}>
            <CreditCard className="h-3.5 w-3.5 mr-1.5" />
            {t("finance.allPayments")}
          </Button>
        </div>
      </motion.div>

      {/* Recent Payments */}
      <motion.div variants={fadeUp} initial="hidden" animate="visible">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">{t("finance.recentPayments")}</h2>
          <Button variant="ghost" size="sm" className="rounded-xl text-xs" onClick={() => navigate("/finance/payments")}>
            {t("finance.viewAll")}
            <ArrowRight className="h-3.5 w-3.5 ml-1" />
          </Button>
        </div>
        <div className="rounded-2xl border bg-card/50 backdrop-blur-sm overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/30">
                  <th className="text-left p-3 font-medium text-muted-foreground text-xs uppercase tracking-wider">{t("finance.student")}</th>
                  <th className="text-left p-3 font-medium text-muted-foreground text-xs uppercase tracking-wider">{t("finance.amount")}</th>
                  <th className="text-left p-3 font-medium text-muted-foreground text-xs uppercase tracking-wider">{t("finance.method")}</th>
                  <th className="text-left p-3 font-medium text-muted-foreground text-xs uppercase tracking-wider">{t("finance.date")}</th>
                  <th className="text-left p-3 font-medium text-muted-foreground text-xs uppercase tracking-wider">{t("finance.status")}</th>
                </tr>
              </thead>
              <tbody>
                {recentPayments.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-muted-foreground">
                      <div className="flex flex-col items-center gap-2">
                        <DollarSign className="h-8 w-8 opacity-30" />
                        <p>{t("finance.noPayments")}</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  recentPayments.map((payment, idx) => (
                    <motion.tr
                      key={idx}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className="border-b last:border-0 hover:bg-muted/30 transition-colors"
                    >
                      <td className="p-3 font-medium">{payment.student}</td>
                      <td className="p-3 font-semibold text-emerald-600">{formatCurrency(payment.amount)}</td>
                      <td className="p-3">
                        <div className="flex items-center gap-1.5 text-muted-foreground">
                          {getPaymentMethodIcon(payment.payment_method)}
                          <span className="text-xs">{payment.payment_method_display}</span>
                        </div>
                      </td>
                      <td className="p-3 text-muted-foreground text-xs">{payment.paid_date}</td>
                      <td className="p-3">
                        <Badge variant="outline" className={`rounded-full text-xs px-2.5 py-0.5 ${getStatusBadge(payment.status)}`}>
                          {payment.status_display}
                        </Badge>
                      </td>
                    </motion.tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </motion.div>

      {/* Debts Overview */}
      <motion.div variants={fadeUp} initial="hidden" animate="visible">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">{t("finance.debtsOverview")}</h2>
          <Button variant="ghost" size="sm" className="rounded-xl text-xs" onClick={() => navigate("/finance/debts")}>
            {t("finance.viewAll")}
            <ArrowRight className="h-3.5 w-3.5 ml-1" />
          </Button>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {debts.slice(0, 6).map((debt, idx) => {
            const total = parseFloat(debt.total_fees)
            const paid = parseFloat(debt.paid_amount)
            const remaining = parseFloat(debt.remaining)
            const percent = total > 0 ? Math.round((paid / total) * 100) : 0
            const { label, color } = getDebtStatus(remaining)

            return (
              <motion.div
                key={debt.student_id}
                variants={cardVariants}
                initial="hidden"
                animate="visible"
                whileHover="hover"
                custom={idx}
                className="rounded-2xl border bg-card/50 backdrop-blur-sm p-4 shadow-sm cursor-pointer"
                onClick={() => navigate(`/finance/debts`)}
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-emerald-500/20">
                    {debt.student_name?.charAt(0) || "?"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm truncate">{debt.student_name}</p>
                    <p className="text-xs text-muted-foreground">{t("finance.student")}</p>
                  </div>
                  <Badge variant="outline" className={`rounded-full text-xs px-2.5 py-0.5 ${color}`}>
                    {label === "Paid" ? t("finance.paid") : t("finance.debt")}
                  </Badge>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">{t("finance.progress")}</span>
                    <span className="font-medium">{percent}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-muted overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${percent}%` }}
                      transition={{ duration: 1, delay: idx * 0.1, ease: "easeOut" }}
                      className={`h-full rounded-full ${percent >= 100 ? "bg-emerald-500" : percent >= 50 ? "bg-amber-500" : "bg-rose-500"}`}
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2 pt-1">
                    <div>
                      <p className="text-[10px] text-muted-foreground">{t("finance.total")}</p>
                      <p className="text-xs font-semibold">{formatCurrency(debt.total_fees)}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-muted-foreground">{t("finance.paid")}</p>
                      <p className="text-xs font-semibold text-emerald-600">{formatCurrency(debt.paid_amount)}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-muted-foreground">{t("finance.remaining")}</p>
                      <p className="text-xs font-semibold text-rose-600">{formatCurrency(debt.remaining)}</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )
          })}
          {debts.length === 0 && (
            <div className="col-span-full p-8 text-center text-muted-foreground">
              <DollarSign className="h-8 w-8 mx-auto mb-2 opacity-30" />
              <p>{t("finance.noDebts")}</p>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}
