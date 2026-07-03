import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { UserProfile } from "@/types"

interface AuthState {
  access: string | null
  refresh: string | null
  user: UserProfile | null
  isAuthenticated: boolean
  setTokens: (access: string, refresh: string) => void
  setUser: (user: UserProfile) => void
  setAccess: (access: string) => void
  logout: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      access: null,
      refresh: null,
      user: null,
      isAuthenticated: false,
      setTokens: (access, refresh) => set({ access, refresh, isAuthenticated: true }),
      setUser: (user) => set({ user }),
      setAccess: (access) => set({ access }),
      logout: () =>
        set({
          access: null,
          refresh: null,
          user: null,
          isAuthenticated: false,
        }),
    }),
    {
      name: "crm-auth",
      partialize: (state) => ({
        access: state.access,
        refresh: state.refresh,
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
)
