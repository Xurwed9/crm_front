export interface LoginRequest {
  phone_number: string
  password: string
}

export interface LoginResponse {
  access: string
  refresh: string
  user: {
    id: number
    username: string
    full_name: string
    email: string
    role: string
  }
}

export interface RefreshResponse {
  access: string
}

export interface UserProfile {
  id: number
  first_name: string
  last_name: string
  full_name: string
  email: string
  phone_number: string
  role: string
  image: string | null
  address: string
  bio: string
  birth_date: string | null
  created_at: string
  language?: string
  is_active?: boolean
}
