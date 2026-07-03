import { useState, useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useNavigate } from "react-router-dom"
import { useTranslation } from "react-i18next"
import {
  Search, Loader2, Plus, Eye, Edit, Trash2, CreditCard, DollarSign,
  ChevronLeft, ChevronRight, Filter, Download, Printer, FileText,
  ArrowLeft, Banknote, Wallet, Calendar, X,
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
  DialogDescription, DialogFooter,
} from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"
import { usePayments, useDeletePayment } from "@/hooks/useFinance"
import { ITEMS_PER_PAGE } from "@/utils/constants"
import type { Payment } from "@/types/finance"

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

function getPaymentMethodColor(method: string) {
  switch (method) {
    case "cash": return "bg-emerald-500/10 text-emerald-600"
    case "card": return "bg-blue-500/10 text-blue-600"
    case "bank": return "bg-purple-500/10 text-purple-600"
    default: return "bg-gray-500/10 text-gray-600"
  }
}

function getStatusBadge(status: string) {
  const styles: Record<string, string> = {
    paid: "bg-emerald-500/10 text-emerald-600 border-emerald-200",
    pending: "bg-amber-500/10 text-amber-600 border-amber-200",
    failed: "bg-red-500/10 text-red-600 border-red-200",
    refunded: "bg-purple-500/10 text-purple-600 border-purple-200",
  }
  return styles[status] || "bg-gray-500/10 text-gray-600 border-gray-200"
}

export function PaymentsPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(1)
  const [methodFilter, setMethodFilter] = useState<string>("all")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [deleteId, setDeleteId] = useState<number | null>(null)
  const [deleteOpen, setDeleteOpen] = useState(false)

  const { data, isLoading } = usePayments({
    page,
    search: search || undefined,
    payment_method: methodFilter !== "all" ? methodFilter : undefined,
    status: statusFilter !== "all" ? statusFilter : undefined,
  })

  const deletePayment = useDeletePayment()

  const payments = data?.results || []
  const totalCount = data?.count || 0
  const totalPages = Math.ceil(totalCount / ITEMS_PER_PAGE)

  const stats = useMemo(() => {
    const total = payments.reduce((s, p) => s + parseFloat(p.amount || "0"), 0)
    const discounts = payments.reduce((s, p) => s + parseFloat(p.discount || "0"), 0)
    return { total, discounts, count: payments.length }
  }, [payments])

  const handleDelete = async () => {
    if (deleteId === null) return
    await deletePayment.mutateAsync(deleteId)
    setDeleteOpen(false)
    setDeleteId(null)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">{t("payments.loading")}</p>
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
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center shadow-lg shadow-blue-500/20 ring-1 ring-white/10">
              <CreditCard className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
                {t("payments.title")}
              </h1>
              <p className="text-sm text-muted-foreground">{t("payments.subtitle")}</p>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => navigate("/finance")} className="rounded-xl">
            <ArrowLeft className="h-4 w-4 mr-2" />
            {t("payments.dashboard")}
          </Button>
          <Button onClick={() => navigate("/finance/payments/new")} className="rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 shadow-lg shadow-blue-500/20">
            <Plus className="h-4 w-4 mr-2" />
            {t("payments.newPayment")}
          </Button>
        </div>
      </motion.div>

      {/* Stats */}
      <motion.div variants={fadeUp} initial="hidden" animate="visible" className="grid grid-cols-3 gap-3">
        <Card className="rounded-2xl border bg-card/50 backdrop-blur-sm">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
              <CreditCard className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">{t("payments.statTotalPayments")}</p>
              <p className="text-lg font-bold">{stats.count}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-2xl border bg-card/50 backdrop-blur-sm">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
              <DollarSign className="h-5 w-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">{t("payments.statTotalAmount")}</p>
              <p className="text-lg font-bold text-emerald-600">{formatCurrency(stats.total)}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-2xl border bg-card/50 backdrop-blur-sm">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-purple-500/10 flex items-center justify-center">
              <DollarSign className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">{t("payments.statTotalDiscounts")}</p>
              <p className="text-lg font-bold">{formatCurrency(stats.discounts)}</p>
            </div>
          </CardContent>
        </Card>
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
        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={methodFilter}
            onChange={(e) => { setMethodFilter(e.target.value); setPage(1) }}
            className="h-9 rounded-xl border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30"
          >
            <option value="all">{t("payments.allMethods")}</option>
            <option value="cash">{t("payments.cash")}</option>
            <option value="card">{t("payments.card")}</option>
            <option value="bank">{t("payments.bankTransfer")}</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1) }}
            className="h-9 rounded-xl border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30"
          >
            <option value="all">{t("payments.allStatuses")}</option>
            <option value="paid">{t("payments.paid")}</option>
            <option value="pending">{t("payments.pending")}</option>
            <option value="failed">{t("payments.failed")}</option>
            <option value="refunded">{t("payments.refunded")}</option>
          </select>
        </div>
      </motion.div>

      {/* Export */}
      <motion.div variants={fadeUp} initial="hidden" animate="visible" className="flex gap-2">
        <Button variant="outline" size="sm" className="rounded-xl text-xs">
          <Download className="h-3.5 w-3.5 mr-1.5" />
          {t("payments.exportPDF")}
        </Button>
        <Button variant="outline" size="sm" className="rounded-xl text-xs">
          <FileText className="h-3.5 w-3.5 mr-1.5" />
          {t("payments.exportExcel")}
        </Button>
        <Button variant="outline" size="sm" className="rounded-xl text-xs">
          <Printer className="h-3.5 w-3.5 mr-1.5" />
          {t("payments.printReceipt")}
        </Button>
      </motion.div>

      {/* Payments Table */}
      <motion.div variants={fadeUp} initial="hidden" animate="visible" className="rounded-2xl border bg-card/50 backdrop-blur-sm overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/30">
                <th className="text-left p-3 font-medium text-muted-foreground text-xs uppercase tracking-wider">{t("payments.student")}</th>
                <th className="text-left p-3 font-medium text-muted-foreground text-xs uppercase tracking-wider">{t("payments.amount")}</th>
                <th className="text-left p-3 font-medium text-muted-foreground text-xs uppercase tracking-wider">{t("payments.discount")}</th>
                <th className="text-left p-3 font-medium text-muted-foreground text-xs uppercase tracking-wider">{t("payments.method")}</th>
                <th className="text-left p-3 font-medium text-muted-foreground text-xs uppercase tracking-wider">{t("payments.date")}</th>
                <th className="text-left p-3 font-medium text-muted-foreground text-xs uppercase tracking-wider">{t("payments.status")}</th>
                <th className="text-right p-3 font-medium text-muted-foreground text-xs uppercase tracking-wider">{t("payments.actions")}</th>
              </tr>
            </thead>
            <tbody>
              {payments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-12 text-center text-muted-foreground">
                    <div className="flex flex-col items-center gap-3">
                      <CreditCard className="h-10 w-10 opacity-20" />
                      <p className="text-base font-medium">{t("payments.noPayments")}</p>
                      <p className="text-sm">{t("payments.noPaymentsDesc")}</p>
                      <Button onClick={() => navigate("/finance/payments/new")} variant="outline" size="sm" className="rounded-xl mt-2">
                        <Plus className="h-4 w-4 mr-2" />
                        {t("payments.newPayment")}
                      </Button>
                    </div>
                  </td>
                </tr>
              ) : (
                payments.map((payment, idx) => (
                  <motion.tr
                    key={idx}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.03 }}
                    className="border-b last:border-0 hover:bg-muted/30 transition-colors cursor-pointer"
                    onClick={() => navigate(`/finance/payments/${idx + 1}`)}
                  >
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center text-white font-bold text-xs">
                          {payment.student?.charAt(0) || "?"}
                        </div>
                        <span className="font-medium">{payment.student}</span>
                      </div>
                    </td>
                    <td className="p-3 font-semibold text-emerald-600">{formatCurrency(payment.amount)}</td>
                    <td className="p-3 text-muted-foreground">{payment.discount ? formatCurrency(payment.discount) : "-"}</td>
                    <td className="p-3">
                      <div className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${getPaymentMethodColor(payment.payment_method)}`}>
                        {getPaymentMethodIcon(payment.payment_method)}
                        {payment.payment_method_display}
                      </div>
                    </td>
                    <td className="p-3 text-muted-foreground text-xs">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5" />
                        {payment.paid_date}
                      </div>
                    </td>
                    <td className="p-3">
                      <Badge variant="outline" className={`rounded-full text-xs px-2.5 py-0.5 ${getStatusBadge(payment.status)}`}>
                        {payment.status_display}
                      </Badge>
                    </td>
                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg" onClick={(e) => { e.stopPropagation(); navigate(`/finance/payments/${idx + 1}`) }}>
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg" onClick={(e) => { e.stopPropagation(); navigate(`/finance/payments/${idx + 1}/edit`) }}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg text-rose-500 hover:text-rose-600 hover:bg-rose-500/10" onClick={(e) => { e.stopPropagation(); setDeleteId(idx + 1); setDeleteOpen(true) }}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>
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

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent className="rounded-2xl sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Trash2 className="h-5 w-5 text-rose-500" />
              {t("payments.deletePayment")}
            </DialogTitle>
            <DialogDescription>
              {t("payments.deleteConfirm")}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 mt-4">
            <Button variant="outline" onClick={() => setDeleteOpen(false)} className="rounded-xl">
              {t("payments.cancel")}
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={deletePayment.isPending}
              className="rounded-xl"
            >
              {deletePayment.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <Trash2 className="h-4 w-4 mr-2" />
              )}
              {t("payments.delete")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  )
}
