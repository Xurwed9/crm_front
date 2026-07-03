export interface User {
  id: number
  username: string
  phone_number: string
  role: string
  role_display: string
  is_active: boolean
}

export interface UserCreate {
  username: string
  phone_number: string
  first_name?: string
  last_name?: string
  email?: string
  role?: string
  address?: string
  bio?: string
  birth_date?: string
}

export interface UserUpdate {
  username?: string
  phone_number?: string
  first_name?: string
  last_name?: string
  email?: string
  role?: string
  address?: string
  bio?: string
  birth_date?: string
  is_active?: boolean
}

export interface Student {
  id: number
  username?: string
  email?: string
  phone_number?: string
  first_name: string
  last_name: string
  birth_date?: string | null
  address?: string
  status?: string
}

export interface StudentCreate {
  username: string
  email: string
  phone_number: string
  first_name: string
  last_name: string
  birth_date?: string
  address?: string
  status?: string
}

export interface StudentUpdate {
  username?: string
  email?: string
  phone_number?: string
  first_name?: string
  last_name?: string
  birth_date?: string
  address?: string
  status?: string
}

export interface Teacher {
  id: number
  username?: string
  email?: string
  phone_number?: string
  first_name: string
  last_name: string
  speciality?: string
  address?: string
  status?: string
}

export interface TeacherCreate {
  username: string
  email: string
  phone_number: string
  first_name: string
  last_name: string
  speciality?: string
  address?: string
  status?: string
}

export interface TeacherUpdate {
  first_name?: string
  last_name?: string
  speciality?: string
  address?: string
  status?: string
}

export interface UsersResponse {
  count: number
  next: string | null
  previous: string | null
  results: User[]
}
