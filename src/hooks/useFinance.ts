import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import toast from "react-hot-toast"
import { useTranslation } from "react-i18next"
import {
  getDebtsApi, getDebtApi,
  getPaymentsApi, getPaymentApi,
  createPaymentApi, updatePaymentApi, deletePaymentApi,
  getPaymentHistoryApi,
} from "@/api/finance"
import type { PaymentCreate, PaymentUpdate } from "@/types/finance"

export function useDebts(params?: { page?: number; search?: string }) {
  return useQuery({
    queryKey: ["debts", params],
    queryFn: () => getDebtsApi(params),
  })
}

export function useDebtDetailQuery(id: number) {
  return useQuery({
    queryKey: ["debt", id],
    queryFn: () => getDebtApi(id),
    enabled: !!id,
  })
}

export function usePayments(params?: {
  page?: number
  search?: string
  payment_method?: string
  status?: string
}) {
  return useQuery({
    queryKey: ["payments", params],
    queryFn: () => getPaymentsApi(params),
  })
}

export function usePaymentDetailQuery(id: number) {
  return useQuery({
    queryKey: ["payment", id],
    queryFn: () => getPaymentApi(id),
    enabled: !!id,
  })
}

export function usePaymentHistoryQuery(id: number) {
  return useQuery({
    queryKey: ["paymentHistory", id],
    queryFn: () => getPaymentHistoryApi(id),
    enabled: !!id,
  })
}

export function useCreatePayment() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: PaymentCreate) => createPaymentApi(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["payments"] })
      qc.invalidateQueries({ queryKey: ["debts"] })
      toast.success(t("toasts.paymentCreated"))
    },
    onError: (err: any) => {
      const data = err?.response?.data
      let msg = t("toasts.failedToCreatePayment")
      if (typeof data === "string") msg = data
      else if (data?.detail) msg = data.detail
      else if (typeof data === "object") {
        const firstKey = Object.keys(data)[0]
        const firstVal = data[firstKey]
        msg = Array.isArray(firstVal) ? firstVal[0] : String(firstVal)
      }
      toast.error(msg)
    },
  })
}

export function useUpdatePayment() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: PaymentUpdate }) => updatePaymentApi(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["payments"] })
      qc.invalidateQueries({ queryKey: ["debts"] })
      toast.success(t("toasts.paymentUpdated"))
    },
    onError: (err: any) => {
      const data = err?.response?.data
      let msg = t("toasts.failedToUpdatePayment")
      if (typeof data === "string") msg = data
      else if (data?.detail) msg = data.detail
      else if (typeof data === "object") {
        const firstKey = Object.keys(data)[0]
        const firstVal = data[firstKey]
        msg = Array.isArray(firstVal) ? firstVal[0] : String(firstVal)
      }
      toast.error(msg)
    },
  })
}

export function useDeletePayment() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => deletePaymentApi(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["payments"] })
      qc.invalidateQueries({ queryKey: ["debts"] })
      toast.success(t("toasts.paymentDeleted"))
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.detail || t("toasts.failedToDeletePayment")
      toast.error(msg)
    },
  })
}
