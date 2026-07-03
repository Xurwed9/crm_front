export const API_BASE_URL = import.meta.env.VITE_API_URL ?? "https://crm.softclub.win"

export const LANGUAGES = [
  { code: "en", label: "English", flag: "🇬🇧" },
  { code: "ru", label: "Русский", flag: "🇷🇺" },
  { code: "tg", label: "Тоҷикӣ", flag: "🇹🇯" },
] as const

export const USER_ROLES = [
  { value: "admin", label: "Admin" },
  { value: "teacher", label: "Teacher" },
  { value: "student", label: "Student" },
] as const

export const ITEMS_PER_PAGE = 20
