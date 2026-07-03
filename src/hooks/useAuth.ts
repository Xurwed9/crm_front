import { useMutation, useQuery } from "@tanstack/react-query"
import toast from "react-hot-toast"
import { useTranslation } from "react-i18next"
import { useAuthStore } from "@/store/authStore"
import { loginApi, logoutApi, changePasswordApi } from "@/api/auth"
import { getProfileApi, changeLanguageApi } from "@/api/profile"
import type { LoginRequest } from "@/types"
import type { UserProfile } from "@/types/auth"

export function useLogin() {
  const { t } = useTranslation()
  const setTokens = useAuthStore((s) => s.setTokens)
  const setUser = useAuthStore((s) => s.setUser)

  return useMutation({
    mutationFn: (data: LoginRequest) => loginApi(data),
    onSuccess: async (res) => {
      setTokens(res.access, res.refresh)
      setUser(res.user as unknown as UserProfile)
      try {
        const profile = await getProfileApi()
        setUser(profile)
      } catch {
        // profile fetch will retry on next page load
      }
      toast.success(t("toasts.welcomeBack"))
    },
    onError: (err: any) => {
      console.error("Login error:", err)
      const data = err?.response?.data
      const status = err?.response?.status
      let msg = t("toasts.invalidCredentials")
      if (!data && !err?.response) {
        msg = t("toasts.networkError")
      } else if (typeof data === "string") {
        msg = data.length > 200 ? `Server error (${status})` : data
      } else if (data?.detail) {
        msg = data.detail
      } else if (data?.non_field_errors) {
        msg = Array.isArray(data.non_field_errors) ? data.non_field_errors[0] : data.non_field_errors
      } else if (data?.phone_number) {
        msg = Array.isArray(data.phone_number) ? data.phone_number[0] : data.phone_number
      } else if (data?.password) {
        msg = Array.isArray(data.password) ? data.password[0] : data.password
      } else if (typeof data === "object" && data !== null) {
        const firstKey = Object.keys(data)[0]
        const firstVal = data[firstKey]
        msg = Array.isArray(firstVal) ? firstVal[0] : String(firstVal)
      }
      toast.error(msg)
    },
  })
}

export function useProfile() {
  const setUser = useAuthStore((s) => s.setUser)

  return useQuery({
    queryKey: ["profile"],
    queryFn: async () => {
      const data = await getProfileApi()
      setUser(data)
      return data
    },
    retry: false,
    enabled: useAuthStore.getState().isAuthenticated,
  })
}

export function useLogout() {
  const { t } = useTranslation()
  const logout = useAuthStore((s) => s.logout)

  return useMutation({
    mutationFn: () => logoutApi(),
    onSettled: () => {
      logout()
      toast.success(t("toasts.loggedOut"))
      window.location.href = "/login"
    },
  })
}

export function useChangePassword() {
  const { t } = useTranslation()
  return useMutation({
    mutationFn: (data: { old_password: string; new_password: string }) =>
      changePasswordApi(data),
    onSuccess: () => toast.success(t("toasts.passwordChanged")),
    onError: (err: any) => {
      const msg = err?.response?.data?.detail || t("toasts.failedToChangePassword")
      toast.error(msg)
    },
  })
}

export function useChangeLanguage() {
  const { t } = useTranslation()
  const user = useAuthStore((s) => s.user)
  const setUser = useAuthStore((s) => s.setUser)

  return useMutation({
    mutationFn: (language: string) => changeLanguageApi(language),
    onSuccess: (data) => {
      if (data.language && user) {
        setUser({ ...user, language: data.language } as UserProfile)
      }
      toast.success(t("toasts.languageUpdated"))
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.detail || t("toasts.failedToUpdateLanguage")
      toast.error(msg)
    },
  })
}
