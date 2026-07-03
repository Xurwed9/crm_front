import axiosInstance from "./axios"
import type {
  Debt, DebtsResponse,
  Payment, PaymentDetail, PaymentCreate, PaymentUpdate, PaymentsResponse,
  PaymentHistory,
} from "@/types/finance"

export const getDebtsApi = async (params?: {
  page?: number
  search?: string
}): Promise<DebtsResponse> => {
  const res = await axiosInstance.get("/api/payments/debts/", { params })
  return res.data
}

export const getDebtApi = async (id: number): Promise<Debt> => {
  const res = await axiosInstance.get(`/api/payments/debts/${id}/`)
  return res.data
}

export const getPaymentsApi = async (params?: {
  page?: number
  search?: string
  payment_method?: string
  status?: string
}): Promise<PaymentsResponse> => {
  const res = await axiosInstance.get("/api/payments/payments/", { params })
  return res.data
}

export const getPaymentApi = async (id: number): Promise<PaymentDetail> => {
  const res = await axiosInstance.get(`/api/payments/payments/${id}/`)
  return res.data
}

export const createPaymentApi = async (data: PaymentCreate): Promise<PaymentDetail> => {
  const res = await axiosInstance.post("/api/payments/payments/create/", data)
  return res.data
}

export const updatePaymentApi = async (id: number, data: PaymentUpdate): Promise<PaymentDetail> => {
  const res = await axiosInstance.patch(`/api/payments/payments/${id}/update/`, data)
  return res.data
}

export const deletePaymentApi = async (id: number): Promise<void> => {
  await axiosInstance.delete(`/api/payments/payments/${id}/delete/`)
}

export const getPaymentHistoryApi = async (id: number): Promise<PaymentHistory[]> => {
  const res = await axiosInstance.get(`/api/payments/payments/${id}/history/`)
  return res.data
}
