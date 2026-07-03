import { useState, useMemo, useEffect } from "react"
import { motion } from "framer-motion"
import { useParams, useNavigate } from "react-router-dom"
import { useTranslation } from "react-i18next"
import {
  ArrowLeft, Loader2, CreditCard, DollarSign, Calendar,
  User, MessageSquare, Banknote, Wallet, CheckCircle2,
  RefreshCw, XCircle, AlertTriangle,
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import {
  usePaymentDetailQuery,
  useCreatePayment,
  useUpdatePayment,
} from "@/hooks/useFinance"
import { useStudents } from "@/hooks/useStudents"
import toast from "react-hot-toast"

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1, y: 0,
    transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] as const },
  },
}

function formatCurrency(value: string | number) {
  const num = typeof value === "string" ? parseFloat(value) : value
  if (isNaN(num)) return "TJS 0"
  return new Intl.NumberFormat("ru-RU", { style: "currency", currency: "TJS", minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(num).replace("TJS", "TJS ")
}

interface FormData {
  student: string
  amount: string
  discount: string
  paid_date: string
  payment_method: string
  status: string
  comment: string
}

const initialForm: FormData = {
  student: "",
  amount: "",
  discount: "0",
  paid_date: new Date().toISOString().split("T")[0],
  payment_method: "cash",
  status: "paid",
  comment: "",
}

export function PaymentFormPage() {
  const { t } = useTranslation()
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const isEdit = !!id
  const paymentId = parseInt(id || "0")

  const [form, setForm] = useState<FormData>(initialForm)
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({})

  const { data: payment, isLoading: paymentLoading } = usePaymentDetailQuery(paymentId)
  const { data: studentsData } = useStudents()
  const createPayment = useCreatePayment()
  const updatePayment = useUpdatePayment()

  const students = studentsData?.results || []
  const isSubmitting = createPayment.isPending || updatePayment.isPending

  useEffect(() => {
    if (isEdit && payment) {
      setForm({
        student: payment.student_id?.toString() || payment.student || "",
        amount: payment.amount,
        discount: payment.discount || "0",
        paid_date: payment.paid_date,
        payment_method: payment.payment_method,
        status: payment.status,
        comment: payment.comment || "",
      })
    }
  }, [isEdit, payment])

  const remainingPreview = useMemo(() => {
    const amount = parseFloat(form.amount) || 0
    const discount = parseFloat(form.discount) || 0
    return amount - discount
  }, [form.amount, form.discount])

  const validate = (): boolean => {
    const errs: Partial<Record<keyof FormData, string>> = {}
    if (!form.student) errs.student = t("payments.studentRequired")
    if (!form.amount || isNaN(parseFloat(form.amount)) || parseFloat(form.amount) <= 0) {
      errs.amount = t("payments.amountRequired")
    }
    if (!form.paid_date) errs.paid_date = t("payments.dateRequired")
    if (form.discount && (isNaN(parseFloat(form.discount)) || parseFloat(form.discount) < 0)) {
      errs.discount = t("payments.invalidDiscount")
    }
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return

    const payload = {
      student: parseInt(form.student) || 0,
      amount: form.amount,
      discount: form.discount || "0",
      paid_date: form.paid_date,
      payment_method: form.payment_method,
      status: form.status,
      comment: form.comment || undefined,
    }

    try {
      if (isEdit) {
        await updatePayment.mutateAsync({ id: paymentId, data: payload })
      } else {
        await createPayment.mutateAsync(payload as any)
      }
      navigate("/finance/payments")
    } catch {
      // Error handled by mutation
    }
  }

  const updateField = <K extends keyof FormData>(key: K, value: FormData[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  if (isEdit && paymentLoading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">{t("payments.loadingEdit")}</p>
        </div>
      </div>
    )
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 pb-8 max-w-2xl mx-auto">
      {/* Header */}
      <motion.div variants={fadeUp} initial="hidden" animate="visible" className="flex items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/20 ring-1 ring-white/10">
              <CreditCard className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                {isEdit ? t("payments.editPayment") : t("payments.newPayment")}
              </h1>
              <p className="text-sm text-muted-foreground">
                {isEdit ? t("payments.editSubtitle") : t("payments.newSubtitle")}
              </p>
            </div>
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={() => navigate("/finance/payments")} className="rounded-xl">
          <ArrowLeft className="h-4 w-4 mr-2" />
          {t("payments.cancel")}
        </Button>
      </motion.div>

      {/* Form */}
      <motion.form onSubmit={handleSubmit} variants={fadeUp} initial="hidden" animate="visible">
        <Card className="rounded-2xl border bg-card/50 backdrop-blur-sm overflow-hidden shadow-sm">
          <div className="bg-gradient-to-r from-emerald-500/5 to-teal-500/5 px-6 py-4 border-b">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-emerald-600" />
              {t("payments.paymentInfo")}
            </h2>
          </div>
          <CardContent className="p-6 space-y-5">
            {/* Student */}
            <div className="space-y-2">
              <Label htmlFor="student" className="text-sm font-medium">{t("payments.student")}</Label>
              <select
                id="student"
                value={form.student}
                onChange={(e) => updateField("student", e.target.value)}
                className={`flex h-10 w-full rounded-xl border ${errors.student ? "border-rose-300" : "border-input"} bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/30`}
              >
                <option value="">{t("payments.selectStudent")}</option>
                {students.map((s: any) => (
                  <option key={s.id} value={s.id}>
                    {s.first_name} {s.last_name}
                  </option>
                ))}
              </select>
              {errors.student && <p className="text-xs text-rose-500">{errors.student}</p>}
            </div>

            {/* Amount & Discount */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="amount" className="text-sm font-medium">{t("payments.amountLabel")}</Label>
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="500.00"
                  value={form.amount}
                  onChange={(e) => updateField("amount", e.target.value)}
                  className={`rounded-xl ${errors.amount ? "border-rose-300" : ""}`}
                />
                {errors.amount && <p className="text-xs text-rose-500">{errors.amount}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="discount" className="text-sm font-medium">{t("payments.discountLabel")}</Label>
                <Input
                  id="discount"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0"
                  value={form.discount}
                  onChange={(e) => updateField("discount", e.target.value)}
                  className="rounded-xl"
                />
              </div>
            </div>

            {/* Remaining Preview */}
            <div className="bg-gradient-to-r from-emerald-500/5 to-teal-500/5 rounded-xl p-4 border border-emerald-200/30">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5 text-emerald-600" />
                  <span className="text-sm font-medium">{t("payments.netAmount")}</span>
                </div>
                <span className="text-xl font-bold text-emerald-600">{formatCurrency(remainingPreview)}</span>
              </div>
            </div>

            {/* Date */}
            <div className="space-y-2">
              <Label htmlFor="paid_date" className="text-sm font-medium">{t("payments.paymentDate")}</Label>
              <Input
                id="paid_date"
                type="date"
                value={form.paid_date}
                onChange={(e) => updateField("paid_date", e.target.value)}
                className={`rounded-xl ${errors.paid_date ? "border-rose-300" : ""}`}
              />
              {errors.paid_date && <p className="text-xs text-rose-500">{errors.paid_date}</p>}
            </div>

            {/* Payment Method */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">{t("payments.paymentMethod")}</Label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { value: "cash", label: t("payments.cash"), icon: Banknote },
                  { value: "card", label: t("payments.card"), icon: CreditCard },
                  { value: "bank", label: t("payments.bankTransfer"), icon: Wallet },
                ].map((method) => {
                  const Icon = method.icon
                  const isActive = form.payment_method === method.value
                  return (
                    <button
                      key={method.value}
                      type="button"
                      onClick={() => updateField("payment_method", method.value)}
                      className={`flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all duration-200 ${
                        isActive
                          ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-500/5 shadow-sm"
                          : "border-muted hover:border-muted-foreground/30"
                      }`}
                    >
                      <Icon className={`h-6 w-6 ${isActive ? "text-emerald-600" : "text-muted-foreground"}`} />
                      <span className={`text-xs font-medium ${isActive ? "text-emerald-600" : "text-muted-foreground"}`}>
                        {method.label}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Status */}
            <div className="space-y-2">
              <Label htmlFor="status" className="text-sm font-medium">{t("payments.status")}</Label>
              <select
                id="status"
                value={form.status}
                onChange={(e) => updateField("status", e.target.value)}
                className="flex h-10 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/30"
              >
                <option value="paid">{t("payments.paid")}</option>
                <option value="pending">{t("payments.pending")}</option>
                <option value="failed">{t("payments.failed")}</option>
                <option value="refunded">{t("payments.refunded")}</option>
              </select>
            </div>

            {/* Comment */}
            <div className="space-y-2">
              <Label htmlFor="comment" className="text-sm font-medium">{t("payments.commentOptional")}</Label>
              <textarea
                id="comment"
                rows={3}
                placeholder={t("payments.commentPlaceholder")}
                value={form.comment}
                onChange={(e) => updateField("comment", e.target.value)}
                className="flex w-full rounded-xl border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/30 resize-none"
              />
            </div>
          </CardContent>
        </Card>

        {/* Submit */}
        <div className="flex justify-end gap-3 mt-6">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate("/finance/payments")}
            className="rounded-xl"
          >
            {t("payments.cancel")}
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting}
            className="rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 shadow-lg shadow-emerald-500/20 min-w-[140px]"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                {isEdit ? t("payments.updating") : t("payments.creating")}
              </>
            ) : (
              <>
                <CreditCard className="h-4 w-4 mr-2" />
                {isEdit ? t("payments.updatePayment") : t("payments.createPayment")}
              </>
            )}
          </Button>
        </div>
      </motion.form>
    </motion.div>
  )
}
