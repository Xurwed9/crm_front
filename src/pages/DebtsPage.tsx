import { useState, useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useNavigate } from "react-router-dom"
import { useTranslation } from "react-i18next"
import {
  Search, Loader2, DollarSign, ArrowLeft, Filter, ChevronLeft, ChevronRight,
  AlertTriangle, CheckCircle2, XCircle, Clock,
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { useDebts } from "@/hooks/useFinance"
import { ITEMS_PER_PAGE } from "@/utils/constants"
import type { Debt } from "@/types/finance"

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { transition: { staggerChildren: 0.07 } },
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

function formatCurrency(value: string | number) {
  const num = typeof value === "string" ? parseFloat(value) : value
  return new Intl.NumberFormat("ru-RU", { style: "currency", currency: "TJS", minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(num).replace("TJS", "TJS ")
}

function getStatusStyle(remaining: number) {
  if (remaining <= 0) return { label: "Paid", color: "bg-emerald-500/10 text-emerald-600 border-emerald-200", icon: CheckCircle2 }
  if (remaining < 100) return { label: "Partial", color: "bg-amber-500/10 text-amber-600 border-amber-200", icon: Clock }
  return { label: "Unpaid", color: "bg-rose-500/10 text-rose-600 border-rose-200", icon: AlertTriangle }
}

function getStatusLabel(label: string, t: (key: string) => string): string {
  switch (label) {
    case "Paid": return t("payments.paid")
    case "Partial": return t("payments.partial")
    case "Unpaid": return t("payments.unpaid")
    default: return label
  }
}

export function DebtsPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState<"all" | "paid" | "unpaid">("all")

  const { data, isLoading } = useDebts({ page, search: search || undefined })

  const debts = data?.results || []
  const totalCount = data?.count || 0
  const totalPages = Math.ceil(totalCount / ITEMS_PER_PAGE)

  const filteredDebts = useMemo(() => {
    return debts.filter((d) => {
      const remaining = parseFloat(d.remaining)
      if (statusFilter === "paid") return remaining <= 0
      if (statusFilter === "unpaid") return remaining > 0
      return true
    })
  }, [debts, statusFilter])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">{t("payments.loadingDebts")}</p>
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
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-rose-500 to-pink-600 flex items-center justify-center shadow-lg shadow-rose-500/20 ring-1 ring-white/10">
              <AlertTriangle className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-rose-600 to-pink-600 bg-clip-text text-transparent">
                {t("payments.studentDebts")}
              </h1>
              <p className="text-sm text-muted-foreground">{t("payments.debtsSubtitle")}</p>
            </div>
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={() => navigate("/finance")} className="rounded-xl">
          <ArrowLeft className="h-4 w-4 mr-2" />
          {t("payments.backToDashboard")}
        </Button>
      </motion.div>

      {/* Search & Filter */}
      <motion.div variants={fadeUp} initial="hidden" animate="visible" className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-card/50 backdrop-blur-sm rounded-2xl border p-3 shadow-sm">
        <div className="flex items-center gap-2 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder={t("payments.searchPlaceholder")}
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1) }}
              className="pl-9 rounded-xl h-9 text-sm"
            />
          </div>
        </div>
        <div className="flex gap-2">
          {(["all", "paid", "unpaid"] as const).map((s) => (
            <Button
              key={s}
              variant={statusFilter === s ? "default" : "outline"}
              size="sm"
              onClick={() => { setStatusFilter(s); setPage(1) }}
              className="rounded-xl text-xs capitalize"
            >
              {s === "all" ? t("payments.all") : s === "paid" ? t("payments.paid") : t("payments.unpaid")}
            </Button>
          ))}
        </div>
      </motion.div>

      {/* Stats Summary */}
      <motion.div variants={fadeUp} initial="hidden" animate="visible" className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Card className="rounded-2xl border bg-card/50 backdrop-blur-sm">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
              <DollarSign className="h-5 w-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">{t("payments.totalFees")}</p>
              <p className="text-lg font-bold">{formatCurrency(debts.reduce((s, d) => s + parseFloat(d.total_fees), 0))}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-2xl border bg-card/50 backdrop-blur-sm">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">{t("payments.totalPaid")}</p>
              <p className="text-lg font-bold text-emerald-600">{formatCurrency(debts.reduce((s, d) => s + parseFloat(d.paid_amount), 0))}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-2xl border bg-card/50 backdrop-blur-sm">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-purple-500/10 flex items-center justify-center">
              <DollarSign className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">{t("payments.totalDiscounts")}</p>
              <p className="text-lg font-bold">{formatCurrency(debts.reduce((s, d) => s + parseFloat(d.total_discount), 0))}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-2xl border bg-card/50 backdrop-blur-sm">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-rose-500/10 flex items-center justify-center">
              <AlertTriangle className="h-5 w-5 text-rose-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">{t("payments.outstanding")}</p>
              <p className="text-lg font-bold text-rose-600">{formatCurrency(debts.reduce((s, d) => s + parseFloat(d.remaining), 0))}</p>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Debt Cards */}
      <motion.div variants={containerVariants} initial="hidden" animate="visible" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filteredDebts.length === 0 ? (
          <div className="col-span-full p-12 text-center text-muted-foreground">
            <div className="flex flex-col items-center gap-3">
              <DollarSign className="h-12 w-12 opacity-20" />
              <p className="text-lg font-medium">{t("payments.noDebts")}</p>
              <p className="text-sm">{t("payments.noDebtsDesc")}</p>
            </div>
          </div>
        ) : (
          filteredDebts.map((debt, idx) => {
            const total = parseFloat(debt.total_fees)
            const paid = parseFloat(debt.paid_amount)
            const remaining = parseFloat(debt.remaining)
            const discount = parseFloat(debt.total_discount)
            const percent = total > 0 ? Math.round((paid / total) * 100) : 0
            const { label, color, icon: StatusIcon } = getStatusStyle(remaining)

            return (
              <motion.div
                key={debt.student_id}
                variants={cardVariants}
                custom={idx}
                whileHover="hover"
                className="rounded-2xl border bg-card/50 backdrop-blur-sm overflow-hidden shadow-sm"
              >
                <div className="p-5">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-rose-500 to-pink-600 flex items-center justify-center text-white font-bold text-lg shadow-lg">
                      {debt.student_name?.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2) || "?"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold truncate">{debt.student_name}</p>
                      <p className="text-xs text-muted-foreground">{t("payments.studentId", { id: debt.student_id })}</p>
                    </div>
                    <Badge variant="outline" className={`rounded-full text-xs px-2.5 py-0.5 flex items-center gap-1 ${color}`}>
                      <StatusIcon className="h-3 w-3" />
                      {getStatusLabel(label, t)}
                    </Badge>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between text-xs mb-1.5">
                        <span className="text-muted-foreground">{t("payments.paymentProgress")}</span>
                        <span className="font-semibold">{percent}%</span>
                      </div>
                      <div className="h-2.5 rounded-full bg-muted overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${percent}%` }}
                          transition={{ duration: 1.2, delay: idx * 0.08, ease: "easeOut" }}
                          className={`h-full rounded-full ${percent >= 100 ? "bg-emerald-500" : percent >= 50 ? "bg-amber-500" : "bg-rose-500"}`}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-2">
                      <div className="bg-emerald-50 dark:bg-emerald-500/5 rounded-xl p-3">
                        <p className="text-[10px] text-emerald-600 dark:text-emerald-400 uppercase tracking-wider font-medium">{t("payments.totalFees")}</p>
                        <p className="text-sm font-bold mt-0.5">{formatCurrency(total)}</p>
                      </div>
                      <div className="bg-blue-50 dark:bg-blue-500/5 rounded-xl p-3">
                        <p className="text-[10px] text-blue-600 dark:text-blue-400 uppercase tracking-wider font-medium">{t("payments.paid")}</p>
                        <p className="text-sm font-bold mt-0.5 text-blue-600">{formatCurrency(paid)}</p>
                      </div>
                      <div className="bg-purple-50 dark:bg-purple-500/5 rounded-xl p-3">
                        <p className="text-[10px] text-purple-600 dark:text-purple-400 uppercase tracking-wider font-medium">{t("payments.discount")}</p>
                        <p className="text-sm font-bold mt-0.5">{formatCurrency(discount)}</p>
                      </div>
                      <div className="bg-rose-50 dark:bg-rose-500/5 rounded-xl p-3">
                        <p className="text-[10px] text-rose-600 dark:text-rose-400 uppercase tracking-wider font-medium">{t("payments.remaining")}</p>
                        <p className="text-sm font-bold mt-0.5 text-rose-600">{formatCurrency(remaining)}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )
          })
        )}
      </motion.div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <Button variant="outline" size="sm" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1} className="rounded-xl h-9 w-9 p-0">
            <ChevronLeft className="h-4 w-4" />
          </Button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <Button
              key={p}
              variant={page === p ? "default" : "outline"}
              size="sm"
              onClick={() => setPage(p)}
              className="rounded-xl h-9 w-9 p-0 text-xs"
            >
              {p}
            </Button>
          ))}
          <Button variant="outline" size="sm" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page >= totalPages} className="rounded-xl h-9 w-9 p-0">
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}
    </motion.div>
  )
}
