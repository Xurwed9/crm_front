import axios from "axios"
import { useAuthStore } from "@/store/authStore"
import { API_BASE_URL } from "@/utils/constants"

export const publicAxios = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
})

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
})

axiosInstance.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().access
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true

      const refresh = useAuthStore.getState().refresh
      if (!refresh) {
        useAuthStore.getState().logout()
        window.location.href = "/login"
        return Promise.reject(error)
      }

      try {
        const res = await publicAxios.post("/api/accounts/auth/refresh/", { refresh })
        const newAccess = res.data.access
        useAuthStore.getState().setAccess(newAccess)
        originalRequest.headers.Authorization = `Bearer ${newAccess}`
        return axiosInstance(originalRequest)
      } catch {
        useAuthStore.getState().logout()
        window.location.href = "/login"
        return Promise.reject(error)
      }
    }

    return Promise.reject(error)
  }
)

export default axiosInstance
