import { Navigate, useLocation } from "react-router-dom"
import { useAuthStore } from "@/store/authStore"
import { useEffect, useState } from "react"
import { useProfile } from "@/hooks/useAuth"
import { Loader2 } from "lucide-react"
import { useTranslation } from "react-i18next"

interface ProtectedRouteProps {
  children: React.ReactNode
  requiredRole?: string
}

export function ProtectedRoute({ children, requiredRole }: ProtectedRouteProps) {
  const { t } = useTranslation()
  const { isAuthenticated, user } = useAuthStore()
  const location = useLocation()
  const [isChecking, setIsChecking] = useState(true)
  const { isLoading } = useProfile()

  useEffect(() => {
    if (!isLoading) {
      setIsChecking(false)
    }
  }, [isLoading])

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (isChecking || isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">{t("protectedRoute.loading")}</p>
        </div>
      </div>
    )
  }

  if (requiredRole && user?.role !== "admin" && user?.role !== requiredRole) {
    return <Navigate to="/dashboard" replace />
  }

  return <>{children}</>
}
