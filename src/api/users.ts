import axiosInstance from "./axios"
import type { User, UserCreate, UserUpdate, UsersResponse } from "@/types"

export const getUsersApi = async (params?: {
  page?: number
  search?: string
  role?: string
}): Promise<UsersResponse> => {
  const res = await axiosInstance.get("/api/accounts/users/", { params })
  return res.data
}

export const getUserApi = async (id: number): Promise<User> => {
  const res = await axiosInstance.get(`/api/accounts/users/${id}/`)
  return res.data
}

export const createUserApi = async (data: UserCreate): Promise<User> => {
  const res = await axiosInstance.post("/api/accounts/users/create/", data)
  return res.data
}

export const updateUserApi = async (id: number, data: UserUpdate): Promise<User> => {
  const res = await axiosInstance.patch(`/api/accounts/users/${id}/update/`, data)
  return res.data
}

export const changeUserRoleApi = async (id: number, role: string): Promise<User> => {
  const res = await axiosInstance.patch(`/api/accounts/users/${id}/role/`, { role })
  return res.data
}

export const deleteUserApi = async (id: number): Promise<void> => {
  await axiosInstance.delete(`/api/accounts/users/${id}/delete/`)
}
