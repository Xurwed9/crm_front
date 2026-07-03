import axiosInstance from "./axios"
import type { UserProfile } from "@/types"

export const getProfileApi = async (): Promise<UserProfile> => {
  const res = await axiosInstance.get("/api/accounts/profile/")
  return res.data
}

export const updateProfileApi = async (data: Partial<UserProfile>): Promise<UserProfile> => {
  const res = await axiosInstance.patch("/api/accounts/profile/", data)
  return res.data
}

export const uploadProfileImageApi = async (file: File): Promise<UserProfile> => {
  const formData = new FormData()
  formData.append("image", file)
  const res = await axiosInstance.patch("/api/accounts/profile/image/", formData)
  return res.data
}

export const changeLanguageApi = async (language: string): Promise<{ detail: string; language: string }> => {
  const res = await axiosInstance.patch("/api/accounts/profile/language/", { language })
  return res.data
}
