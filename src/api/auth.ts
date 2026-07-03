import { publicAxios } from "./axios"
import axiosInstance from "./axios"
import type { LoginRequest, LoginResponse, RefreshResponse } from "@/types"

export const loginApi = async (data: LoginRequest): Promise<LoginResponse> => {
  const res = await publicAxios.post("/api/accounts/auth/login/", data)
  return res.data
}

export const refreshTokenApi = async (refresh: string): Promise<RefreshResponse> => {
  const res = await publicAxios.post("/api/accounts/auth/refresh/", { refresh })
  return res.data
}

export const logoutApi = async (): Promise<void> => {
  await axiosInstance.post("/api/accounts/auth/logout/")
}

export const changePasswordApi = async (data: {
  old_password: string
  new_password: string
}): Promise<void> => {
  await axiosInstance.post("/api/accounts/auth/change-password/", data)
}
