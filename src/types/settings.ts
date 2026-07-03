export interface Organization {
  id: number
  name: string
  logo: string | null
}

export interface OrganizationCreate {
  name: string
  logo?: File | string | null
}

export type OrganizationUpdate = Partial<OrganizationCreate>

export interface Branch {
  id: number
  name: string
  address: string
  phone: string
  created_at?: string
  updated_at?: string
}

export interface BranchCreate {
  name: string
  address: string
  phone: string
}

export type BranchUpdate = Partial<BranchCreate>

export interface Room {
  id: number
  name: string
  capacity: number
  branch: number
  branch_name?: string
  created_at?: string
  updated_at?: string
}

export interface RoomCreate {
  name: string
  capacity: number
  branch: number
}

export type RoomUpdate = Partial<RoomCreate>

export interface LessonTime {
  id: number
  label: string
  start_time: string
  end_time: string
  created_at?: string
  updated_at?: string
}

export interface LessonTimeCreate {
  label: string
  start_time: string
  end_time: string
}

export type LessonTimeUpdate = Partial<LessonTimeCreate>

export interface SMTP {
  id: number
  host: string
  port: number
  use_tls: boolean
  host_user: string
  host_password: string
  from_email: string
  created_at?: string
  updated_at?: string
}

export interface SMTPCreate {
  host: string
  port: number
  use_tls: boolean
  host_user: string
  host_password: string
  from_email: string
}

export type SMTPUpdate = Partial<SMTPCreate>

export interface TelegramBot {
  id: number
  bot_token: string
  chat_id: string
  is_active: boolean
  created_at?: string
  updated_at?: string
}

export interface TelegramBotCreate {
  bot_token: string
  chat_id: string
  is_active: boolean
}

export type TelegramBotUpdate = Partial<TelegramBotCreate>

export interface Backup {
  id: number
  schedule: string
  retention_days: number
  is_enabled: boolean
  last_backup_at: string | null
  created_at?: string
  updated_at?: string
}

export interface BackupCreate {
  schedule: string
  retention_days: number
  is_enabled: boolean
}

export type BackupUpdate = Partial<BackupCreate>

export interface PaginatedResponse<T> {
  count: number
  next: string | null
  previous: string | null
  results: T[]
}
