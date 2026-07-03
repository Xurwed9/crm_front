import { useState } from "react"
import { motion } from "framer-motion"
import { useParams, useNavigate } from "react-router-dom"
import { useTranslation } from "react-i18next"
import {
  ArrowLeft, Loader2, Calendar, Clock, CreditCard, DollarSign,
  Edit, Trash2, User, MessageSquare, Banknote, Wallet, AlertTriangle,
  CheckCircle2, RefreshCw, Plus, XCircle,
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
  DialogDescription, DialogFooter,
} from "@/components/ui/dialog"
import {
  usePaymentDetailQuery, usePaymentHistoryQuery, useDeletePayment,
} from "@/hooks/useFinance"
import type { PaymentHistory } from "@/types/finance"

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
    case "cash": return <Banknote className="h-5 w-5" />
    case "card": return <CreditCard className="h-5 w-5" />
    case "bank": return <Wallet className="h-5 w-5" />
    default: return <DollarSign className="h-5 w-5" />
  }
}

function getPaymentMethodColor(method: string) {
  switch (method) {
    case "cash": return "bg-emerald-500/10 text-emerald-600 border-emerald-200"
    case "card": return "bg-blue-500/10 text-blue-600 border-blue-200"
    case "bank": return "bg-purple-500/10 text-purple-600 border-purple-200"
    default: return "bg-gray-500/10 text-gray-600 border-gray-200"
  }
}

function getStatusStyle(status: string) {
  const styles: Record<string, { color: string; icon: any }> = {
    paid: { color: "bg-emerald-500/10 text-emerald-600 border-emerald-200", icon: CheckCircle2 },
    pending: { color: "bg-amber-500/10 text-amber-600 border-amber-200", icon: RefreshCw },
    failed: { color: "bg-red-500/10 text-red-600 border-red-200", icon: XCircle },
    refunded: { color: "bg-purple-500/10 text-purple-600 border-purple-200", icon: AlertTriangle },
  }
  return styles[status] || { color: "bg-gray-500/10 text-gray-600 border-gray-200", icon: CheckCircle2 }
}

function getActionIcon(action: string) {
  switch (action) {
    case "created": return <Plus className="h-4 w-4" />
    case "updated": return <Edit className="h-4 w-4" />
    case "deleted": return <Trash2 className="h-4 w-4" />
    default: return <RefreshCw className="h-4 w-4" />
  }
}

function getActionColor(action: string) {
  switch (action) {
    case "created": return "bg-emerald-500 text-white"
    case "updated": return "bg-blue-500 text-white"
    case "deleted": return "bg-rose-500 text-white"
    default: return "bg-gray-500 text-white"
  }
}

function formatChangedValue(key: string, value: unknown): string {
  if (value === null || value === undefined) return "-"
  return String(value)
}

export function PaymentDetailPage() {
  const { t } = useTranslation()
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const paymentId = parseInt(id || "0")
  const [deleteOpen, setDeleteOpen] = useState(false)

  const { data: payment, isLoading } = usePaymentDetailQuery(paymentId)
  const { data: history } = usePaymentHistoryQuery(paymentId)
  const deletePayment = useDeletePayment()

  const handleDelete = async () => {
    await deletePayment.mutateAsync(paymentId)
    setDeleteOpen(false)
    navigate("/finance/payments")
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">{t("payments.loadingDetail")}</p>
        </div>
      </div>
    )
  }

  if (!payment) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <AlertTriangle className="h-8 w-8 text-rose-500" />
          <p className="text-lg font-medium">{t("payments.notFound")}</p>
          <Button variant="outline" onClick={() => navigate("/finance/payments")} className="rounded-xl">
            <ArrowLeft className="h-4 w-4 mr-2" />
            {t("payments.backToList")}
          </Button>
        </div>
      </div>
    )
  }

  const StatusIcon = getStatusStyle(payment.status).icon
  const statusColor = getStatusStyle(payment.status).color
  const methodColor = getPaymentMethodColor(payment.payment_method)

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
              <div className="flex items-center gap-2">
                <h1 className="text-3xl font-bold tracking-tight">{t("payments.paymentDetail")}</h1>
                <Badge variant="outline" className={`rounded-full text-xs px-3 py-0.5 flex items-center gap-1.5 ${statusColor}`}>
                  <StatusIcon className="h-3.5 w-3.5" />
                  {payment.status_display || payment.status}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">{t("payments.paymentBy", { student: payment.student })}</p>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => navigate("/finance/payments")} className="rounded-xl">
            <ArrowLeft className="h-4 w-4 mr-2" />
            {t("payments.back")}
          </Button>
          <Button variant="outline" size="sm" onClick={() => navigate(`/finance/payments/${paymentId}/edit`)} className="rounded-xl">
            <Edit className="h-4 w-4 mr-2" />
            {t("payments.edit")}
          </Button>
          <Button variant="destructive" size="sm" onClick={() => setDeleteOpen(true)} className="rounded-xl">
            <Trash2 className="h-4 w-4 mr-2" />
            {t("payments.delete")}
          </Button>
        </div>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Payment Info */}
        <motion.div variants={fadeUp} initial="hidden" animate="visible" className="lg:col-span-2 space-y-6">
          {/* Payment Summary */}
          <Card className="rounded-2xl border bg-card/50 backdrop-blur-sm overflow-hidden shadow-sm">
            <div className="bg-gradient-to-r from-blue-500/5 to-cyan-500/5 px-6 py-4 border-b">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <DollarSign className="h-5 w-5 text-blue-600" />
                {t("payments.paymentSummary")}
              </h2>
            </div>
            <CardContent className="p-6">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-emerald-50 dark:bg-emerald-500/5 rounded-xl p-4">
                  <p className="text-[10px] text-emerald-600 dark:text-emerald-400 uppercase tracking-wider font-medium mb-1">{t("payments.amount")}</p>
                  <p className="text-2xl font-bold text-emerald-600">{formatCurrency(payment.amount)}</p>
                </div>
                <div className="bg-purple-50 dark:bg-purple-500/5 rounded-xl p-4">
                  <p className="text-[10px] text-purple-600 dark:text-purple-400 uppercase tracking-wider font-medium mb-1">{t("payments.discount")}</p>
                  <p className="text-2xl font-bold">{payment.discount ? formatCurrency(payment.discount) : "-"}</p>
                </div>
                <div className="bg-blue-50 dark:bg-blue-500/5 rounded-xl p-4">
                  <p className="text-[10px] text-blue-600 dark:text-blue-400 uppercase tracking-wider font-medium mb-1">{t("payments.method")}</p>
                  <div className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium mt-1 ${methodColor}`}>
                    {getPaymentMethodIcon(payment.payment_method)}
                    {payment.payment_method_display}
                  </div>
                </div>
                <div className="bg-amber-50 dark:bg-amber-500/5 rounded-xl p-4">
                  <p className="text-[10px] text-amber-600 dark:text-amber-400 uppercase tracking-wider font-medium mb-1">{t("payments.status")}</p>
                  <Badge variant="outline" className={`rounded-full text-xs px-2.5 py-0.5 flex items-center gap-1.5 w-fit mt-1 ${statusColor}`}>
                    <StatusIcon className="h-3.5 w-3.5" />
                    {payment.status_display || payment.status}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Dates & Comment */}
          <Card className="rounded-2xl border bg-card/50 backdrop-blur-sm overflow-hidden shadow-sm">
            <div className="bg-gradient-to-r from-blue-500/5 to-cyan-500/5 px-6 py-4 border-b">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <Clock className="h-5 w-5 text-blue-600" />
                {t("payments.details")}
              </h2>
            </div>
            <CardContent className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-3">
                  <Calendar className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-xs text-muted-foreground">{t("payments.paymentDate")}</p>
                    <p className="font-medium">{payment.paid_date}</p>
                  </div>
                </div>
                {payment.created_at && (
                  <div className="flex items-center gap-3">
                    <Clock className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-xs text-muted-foreground">{t("payments.created")}</p>
                      <p className="font-medium">{payment.created_at}</p>
                    </div>
                  </div>
                )}
                {payment.updated_at && (
                  <div className="flex items-center gap-3">
                    <RefreshCw className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-xs text-muted-foreground">{t("payments.lastUpdated")}</p>
                      <p className="font-medium">{payment.updated_at}</p>
                    </div>
                  </div>
                )}
              </div>
              {payment.comment && (
                <>
                  <Separator />
                  <div className="flex items-start gap-3">
                    <MessageSquare className="h-5 w-5 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">{t("payments.comment")}</p>
                      <p className="text-sm">{payment.comment}</p>
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Sidebar */}
        <motion.div variants={fadeUp} initial="hidden" animate="visible" className="space-y-6">
          {/* Student Card */}
          <Card className="rounded-2xl border bg-card/50 backdrop-blur-sm overflow-hidden shadow-sm">
            <div className="bg-gradient-to-r from-blue-500/5 to-cyan-500/5 px-6 py-4 border-b">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <User className="h-5 w-5 text-blue-600" />
                {t("payments.student")}
              </h2>
            </div>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="h-14 w-14 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center text-white font-bold text-lg shadow-lg">
                  {payment.student?.charAt(0) || "?"}
                </div>
                <div>
                  <p className="font-semibold text-lg">{payment.student}</p>
                  {payment.student_id && (
                    <p className="text-xs text-muted-foreground">{t("payments.studentId", { id: payment.student_id })}</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* History Timeline */}
      {history && history.length > 0 && (
        <motion.div variants={fadeUp} initial="hidden" animate="visible">
          <Card className="rounded-2xl border bg-card/50 backdrop-blur-sm overflow-hidden shadow-sm">
            <div className="bg-gradient-to-r from-blue-500/5 to-cyan-500/5 px-6 py-4 border-b">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <RefreshCw className="h-5 w-5 text-blue-600" />
                {t("payments.paymentHistory")}
              </h2>
            </div>
            <CardContent className="p-6">
              <div className="relative">
                <div className="absolute left-6 top-0 bottom-0 w-px bg-border" />
                <div className="space-y-6">
                  {history.map((item: PaymentHistory, idx: number) => (
                    <motion.div
                      key={item.id || idx}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className="relative pl-14"
                    >
                      <div className={`absolute left-4 top-1 h-4 w-4 rounded-full flex items-center justify-center ${getActionColor(item.action)} ring-4 ring-background`}>
                        {getActionIcon(item.action)}
                      </div>
                      <div className="bg-muted/30 rounded-xl p-4 border">
                        <div className="flex items-center justify-between mb-2">
                          <Badge variant="outline" className="rounded-full text-xs px-2.5 py-0.5 capitalize">
                            {item.action_display}
                          </Badge>
                          <span className="text-xs text-muted-foreground">{item.changed_date}</span>
                        </div>
                        {Object.keys(item.old_data || {}).length > 0 && (
                          <div className="grid grid-cols-2 gap-3 mt-3">
                            <div>
                              <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium mb-1">{t("payments.previous")}</p>
                              <div className="space-y-1">
                                {Object.entries(item.old_data).map(([key, val]) => (
                                  <div key={key} className="flex justify-between text-xs bg-rose-50 dark:bg-rose-500/5 rounded-lg px-2 py-1">
                                    <span className="text-muted-foreground capitalize">{key.replace(/_/g, " ")}</span>
                                    <span className="font-medium text-rose-600 line-through">{formatChangedValue(key, val)}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                            <div>
                              <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium mb-1">{t("payments.new")}</p>
                              <div className="space-y-1">
                                {Object.entries(item.new_data).map(([key, val]) => (
                                  <div key={key} className="flex justify-between text-xs bg-emerald-50 dark:bg-emerald-500/5 rounded-lg px-2 py-1">
                                    <span className="text-muted-foreground capitalize">{key.replace(/_/g, " ")}</span>
                                    <span className="font-medium text-emerald-600">{formatChangedValue(key, val)}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Delete Dialog */}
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
