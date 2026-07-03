export interface NotificationLog {
  event_type: string
  event_type_display: string
  channel: string
  channel_display: string
  recipient: string
  subject: string
  status: string
  status_display: string
  sent_at: string
  created_at: string
  body?: string
  error_message?: string
  id?: number
}

export interface NotificationLogsResponse {
  count: number
  next: string | null
  previous: string | null
  results: NotificationLog[]
}

export interface NotificationSend {
  recipient: string
  channel: string
  subject: string
  body: string
}

export interface NotificationSettings {
  email_enabled: boolean
  sms_enabled: boolean
  telegram_enabled: boolean
  telegram_chat_id: string
}
