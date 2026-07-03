import { useMutation, useQueryClient } from "@tanstack/react-query"
import toast from "react-hot-toast"
import { useTranslation } from "react-i18next"
import { updateProfileApi, uploadProfileImageApi } from "@/api/profile"
import { useAuthStore } from "@/store/authStore"
import type { UserProfile } from "@/types"

export function useUpdateProfile() {
  const { t } = useTranslation()
  const setUser = useAuthStore((s) => s.setUser)
  const qc = useQueryClient()

  return useMutation({
    mutationFn: (data: Partial<UserProfile>) => updateProfileApi(data),
    onSuccess: (data) => {
      setUser(data)
      qc.invalidateQueries({ queryKey: ["profile"] })
      toast.success(t("toasts.profileUpdated"))
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.detail || t("toasts.failedToUpdateProfile")
      toast.error(msg)
    },
  })
}

export function useUploadImage() {
  const { t } = useTranslation()
  const user = useAuthStore((s) => s.user)
  const setUser = useAuthStore((s) => s.setUser)
  const qc = useQueryClient()

  return useMutation({
    mutationFn: (file: File) => uploadProfileImageApi(file),
    onSuccess: (data) => {
      if (data && user) {
        setUser({ ...user, image: data.image } as UserProfile)
      }
      qc.invalidateQueries({ queryKey: ["profile"] })
      toast.success(t("toasts.imageUploaded"))
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.detail || t("toasts.failedToUploadImage")
      toast.error(msg)
    },
  })
}
