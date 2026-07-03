export interface Debt {
  student_id: number
  student_name: string
  total_fees: string
  paid_amount: string
  total_discount: string
  remaining: string
}

export interface Payment {
  student: string
  amount: string
  discount: string
  paid_date: string
  payment_method: string
  payment_method_display: string
  status: string
  status_display: string
  comment?: string
  created_at?: string
  updated_at?: string
}

export interface PaymentDetail extends Payment {
  id?: number
  student: string
  student_id?: number
}

export interface PaymentCreate {
  student: number
  amount: string
  discount: string
  paid_date: string
  payment_method: string
  status: string
  comment?: string
}

export type PaymentUpdate = Partial<PaymentCreate>

export interface PaymentHistory {
  id: number
  action: string
  action_display: string
  changed_date: string
  old_data: Record<string, unknown>
  new_data: Record<string, unknown>
}

export interface PaymentsResponse {
  count: number
  next: string | null
  previous: string | null
  results: Payment[]
}

export interface DebtsResponse {
  count: number
  next: string | null
  previous: string | null
  results: Debt[]
}
