import { useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { motion } from "framer-motion"
import { useTranslation } from "react-i18next"
import {
  Building2,
  Eye,
  EyeOff,
  Loader2,
  Smartphone,
  LockKeyhole,
  LogIn,
} from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useLogin } from "@/hooks/useAuth"
import { useAuthStore } from "@/store/authStore"

export function LoginPage() {
  const { t } = useTranslation()

  const loginSchema = z.object({
    phone_number: z.string().min(1, t("auth.phoneNumberRequired")),
    password: z.string().min(1, t("auth.passwordRequired")),
  })

  type LoginForm = z.infer<typeof loginSchema>
  const navigate = useNavigate()
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const loginMutation = useLogin()
  const [showPassword, setShowPassword] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  })

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/dashboard", { replace: true })
    }
  }, [isAuthenticated, navigate])

  const onSubmit = (data: LoginForm) => {
    const phone = data.phone_number.startsWith("+992")
      ? data.phone_number
      : `+992${data.phone_number}`
    loginMutation.mutate({ ...data, phone_number: phone }, {
      onSuccess: () => {
        navigate("/dashboard", { replace: true })
      },
    })
  }

  return (
    <div className="space-y-7">
      <div className="flex flex-col items-center space-y-4 text-center">
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{
            type: "spring",
            stiffness: 200,
            damping: 12,
            delay: 0.1,
          }}
          className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#5b5cf6] to-[#22c7ff] shadow-lg shadow-[#5b5cf6]/25"
        >
          <Building2 className="h-8 w-8 text-white" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-1"
        >
          <h1 className="text-2xl font-bold tracking-tight text-white">
            {t("auth.crmDashboard")}
          </h1>
          <p className="text-sm text-[#94a3b8]">
            {t("auth.loginSubtitle")}
          </p>
        </motion.div>
      </div>

      <motion.form
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-4"
      >
        <div className="space-y-2">
          <label className="text-sm font-medium text-[#94a3b8]">
            {t("auth.phoneNumber")}
          </label>
          <div className="relative">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
              <Smartphone className="h-4 w-4 text-[#5b5cf6]" />
            </div>
            <div className="pointer-events-none absolute inset-y-0 left-9 flex items-center pr-3">
              <span className="text-sm font-medium text-white/60">+992</span>
            </div>
            <input
              id="phone_number"
              type="tel"
              placeholder="123 456 789"
              autoComplete="tel"
              {...register("phone_number")}
              className={`flex h-11 w-full rounded-xl border bg-[#111827] pl-[4.5rem] pr-3.5 py-2 text-sm text-white ring-offset-background placeholder:text-[#94a3b8]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5b5cf6]/50 focus-visible:ring-offset-2 transition-all duration-200 ${
                errors.phone_number
                  ? "border-[#ff4d6d] focus-visible:ring-[#ff4d6d]/50"
                  : "border-white/[0.08]"
              }`}
            />
          </div>
          {errors.phone_number && (
            <p className="text-sm text-[#ff4d6d]">{errors.phone_number.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-[#94a3b8]">
            {t("auth.password")}
          </label>
          <div className="relative">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
              <LockKeyhole className="h-4 w-4 text-[#5b5cf6]" />
            </div>
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder={t("auth.enterPassword")}
              autoComplete="current-password"
              {...register("password")}
              className={`flex h-11 w-full rounded-xl border bg-[#111827] pl-10 pr-10 py-2 text-sm text-white ring-offset-background placeholder:text-[#94a3b8]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5b5cf6]/50 focus-visible:ring-offset-2 transition-all duration-200 ${
                errors.password
                  ? "border-[#ff4d6d] focus-visible:ring-[#ff4d6d]/50"
                  : "border-white/[0.08]"
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-[#94a3b8] hover:text-white transition-colors"
              aria-label={showPassword ? t("auth.hidePassword") : t("auth.showPassword")}
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
          {errors.password && (
            <p className="text-sm text-[#ff4d6d]">{errors.password.message}</p>
          )}
        </div>

        <Button
          type="submit"
          className="w-full h-11 text-base font-semibold"
          size="lg"
          disabled={loginMutation.isPending}
        >
          {loginMutation.isPending ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              {t("auth.loggingIn")}
            </>
          ) : (
            <>
              <LogIn className="mr-2 h-5 w-5" />
              {t("auth.login")}
            </>
          )}
        </Button>
      </motion.form>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="text-center text-xs text-[#94a3b8]/60"
      >
        {t("auth.copyright")}
      </motion.p>
    </div>
  )
}
