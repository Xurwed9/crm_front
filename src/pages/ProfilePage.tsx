import { useRef, useState } from "react"
import { useTranslation } from "react-i18next"
import { motion } from "framer-motion"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import {
  Camera, Loader2, Mail, Phone, MapPin, Calendar, Shield,
  User, Lock, LogOut, Edit, ChevronRight, Bell, Globe,
  CheckCircle2, Save,
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import { useAuthStore } from "@/store/authStore"
import { useUpdateProfile, useUploadImage } from "@/hooks/useProfile"
import { useChangePassword, useLogout } from "@/hooks/useAuth"
import { API_BASE_URL } from "@/utils/constants"
import toast from "react-hot-toast"

export function ProfilePage() {
  const { t } = useTranslation()
  const user = useAuthStore((s) => s.user)
  const logout = useLogout()
  const updateProfile = useUpdateProfile()
  const uploadImage = useUploadImage()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [activeTab, setActiveTab] = useState("info")
  const [editName, setEditName] = useState("")
  const [editPhone, setEditPhone] = useState("")
  const [editAddress, setEditAddress] = useState("")

  const tabs = [
    { id: "info", label: t("profile.information"), icon: User },
    { id: "edit", label: t("profile.editProfile"), icon: Edit },
    { id: "security", label: t("profile.security"), icon: Lock },
  ]

  const infoItems = [
    { icon: Mail, label: t("profile.email"), key: "email" as const },
    { icon: Phone, label: t("profile.phoneNumber"), key: "phone_number" as const },
    { icon: MapPin, label: t("profile.address"), key: "address" as const },
    { icon: Calendar, label: t("profile.birthDate"), key: "birth_date" as const, format: (v: string | null) => v ? new Date(v).toLocaleDateString() : "—" },
    { icon: Shield, label: t("profile.role"), key: "role" as const },
    { icon: Globe, label: t("profile.language"), key: "language" as const },
    { icon: Calendar, label: t("profile.memberSince"), key: "created_at" as const, format: (v: string) => v ? new Date(v).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }) : "—" },
  ]

  const initials = user?.full_name
    ? user.full_name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : "U"

  const avatarUrl = user?.image
    ? user.image.startsWith("http") ? user.image : `${API_BASE_URL}${user.image}`
    : undefined

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) uploadImage.mutate(file)
  }

  const handleSaveProfile = () => {
    const payload: Record<string, string> = {}
    if (editName) payload.full_name = editName
    if (editPhone) payload.phone_number = editPhone
    if (editAddress) payload.address = editAddress
    if (Object.keys(payload).length === 0) {
      toast.error(t("profile.noChanges"))
      return
    }
    updateProfile.mutate(payload as any)
  }

  const changePassword = useChangePassword()

  const passwordSchema = z
    .object({
      old_password: z.string().min(1, t("settings.currentPasswordRequired")),
      new_password: z.string().min(8, t("settings.passwordMinLength")),
      confirm_password: z.string().min(1, t("settings.confirmPasswordRequired")),
    })
    .refine((data) => data.new_password === data.confirm_password, {
      message: t("settings.passwordsDontMatch"),
      path: ["confirm_password"],
    })

  type PasswordForm = z.infer<typeof passwordSchema>

  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    reset: resetPassword,
    formState: { errors: passwordErrors },
  } = useForm<PasswordForm>({
    resolver: zodResolver(passwordSchema),
  })

  const onPasswordSubmit = (data: PasswordForm) => {
    changePassword.mutate(
      { old_password: data.old_password, new_password: data.new_password },
      { onSuccess: () => resetPassword() }
    )
  }

  const getValue = (key: string) => {
    const val = (user as any)?.[key]
    const item = infoItems.find(i => i.key === key)
    return item?.format ? item.format(val) : val || "—"
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 pb-8">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <span>{t("profile.home")}</span>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-foreground font-medium">{t("profile.title")}</span>
      </div>

      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        {/* Sidebar */}
        <div className="space-y-4">
          <Card className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
            <div className="relative h-24 bg-gradient-to-r from-primary/20 to-primary/5">
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,var(--color-primary)/0.15,transparent_60%)]" />
            </div>
            <CardContent className="px-5 pb-5">
              <div className="flex flex-col items-center -mt-12">
                <div className="relative group">
                  <div className="h-24 w-24 rounded-2xl bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center shadow-lg shadow-primary/25 ring-4 ring-background">
                    <Avatar className="h-full w-full rounded-2xl">
                      <AvatarImage src={avatarUrl} alt={user?.full_name || t("profile.title")} />
                      <AvatarFallback className="rounded-2xl text-3xl bg-transparent text-white font-bold">
                        {uploadImage.isPending ? <Loader2 className="h-6 w-6 animate-spin" /> : initials}
                      </AvatarFallback>
                    </Avatar>
                  </div>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute -bottom-1 -right-1 h-8 w-8 rounded-xl bg-primary flex items-center justify-center shadow-lg hover:bg-primary/90 transition-all duration-200 hover:scale-105"
                    aria-label={t("profile.uploadPicture")}
                  >
                    <Camera className="h-4 w-4 text-primary-foreground" />
                  </button>
                  <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                </div>

                <h2 className="text-xl font-bold mt-3">{user?.full_name || t("profile.user")}</h2>
                <Badge variant="secondary" className="mt-1 text-xs capitalize">
                  {user?.role || "—"}
                </Badge>

                <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-3">
                  <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                  <span>{t("profile.active")}</span>
                </div>
              </div>

              <Separator className="my-4" />

              <nav className="space-y-1">
                {tabs.map((tab) => {
                  const Icon = tab.icon
                  const isActive = activeTab === tab.id
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                        isActive
                          ? "bg-primary/10 text-primary shadow-sm"
                          : "text-muted-foreground hover:text-foreground hover:bg-accent"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      {tab.label}
                    </button>
                  )
                })}
              </nav>

              <Separator className="my-4" />

              <Button
                variant="outline"
                className="w-full justify-start text-destructive hover:text-destructive hover:bg-destructive/10 border-destructive/20"
                onClick={() => logout.mutate()}
                disabled={logout.isPending}
              >
                {logout.isPending ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <LogOut className="h-4 w-4 mr-2" />
                )}
                {t("profile.logout")}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <div className="space-y-6">
          {/* Tab: Info */}
          {activeTab === "info" && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <Card className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-border">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-xl bg-primary/10 flex items-center justify-center">
                      <User className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold">{t("profile.personalInfo")}</h3>
                      <p className="text-xs text-muted-foreground">{t("profile.profileDetails")}</p>
                    </div>
                  </div>
                </div>
                <CardContent className="p-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {infoItems.map((item) => (
                      <div key={item.key} className="flex items-start gap-3 p-3.5 rounded-xl bg-muted/30 border border-border/50">
                        <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                          <item.icon className="h-4 w-4 text-primary" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs text-muted-foreground">{item.label}</p>
                          <p className="text-sm font-medium truncate">{getValue(item.key)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Tab: Edit Profile */}
          {activeTab === "edit" && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-border">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-xl bg-primary/10 flex items-center justify-center">
                      <Edit className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold">{t("profile.editProfile")}</h3>
                      <p className="text-xs text-muted-foreground">{t("profile.updateInfo")}</p>
                    </div>
                  </div>
                </div>
                <CardContent className="p-6 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      label={t("profile.fullName")}
                      defaultValue={user?.full_name || ""}
                      onChange={(e) => setEditName(e.target.value)}
                    />
                    <Input
                      label={t("profile.phoneNumber")}
                      defaultValue={user?.phone_number || ""}
                      onChange={(e) => setEditPhone(e.target.value)}
                    />
                    <div className="sm:col-span-2">
                      <Input
                        label={t("profile.address")}
                        defaultValue={user?.address || ""}
                        onChange={(e) => setEditAddress(e.target.value)}
                      />
                    </div>
                    <Input label={t("profile.email")} defaultValue={user?.email || ""} disabled />
                  </div>
                  <div className="flex justify-end pt-2">
                    <Button
                      onClick={handleSaveProfile}
                      disabled={updateProfile.isPending}
                      className="min-w-[140px]"
                    >
                      {updateProfile.isPending ? (
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      ) : (
                        <Save className="h-4 w-4 mr-2" />
                      )}
                      {t("profile.saveChanges")}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Tab: Security */}
          {activeTab === "security" && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <Card className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-border">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-xl bg-primary/10 flex items-center justify-center">
                      <Lock className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold">{t("profile.changePassword")}</h3>
                      <p className="text-xs text-muted-foreground">{t("profile.updatePassword")}</p>
                    </div>
                  </div>
                </div>
                <CardContent className="p-6 space-y-4">
                <form onSubmit={handlePasswordSubmit(onPasswordSubmit)} className="space-y-4">
                  <Input
                    label={t("profile.currentPassword")}
                    type="password"
                    placeholder={t("profile.enterCurrentPassword")}
                    error={passwordErrors.old_password?.message}
                    {...registerPassword("old_password")}
                  />
                  <Input
                    label={t("profile.newPassword")}
                    type="password"
                    placeholder={t("profile.enterNewPassword")}
                    error={passwordErrors.new_password?.message}
                    {...registerPassword("new_password")}
                  />
                  <Input
                    label={t("profile.confirmPassword")}
                    type="password"
                    placeholder={t("profile.confirmNewPassword")}
                    error={passwordErrors.confirm_password?.message}
                    {...registerPassword("confirm_password")}
                  />
                  <div className="flex justify-end pt-2">
                    <Button type="submit" className="min-w-[140px]" disabled={changePassword.isPending}>
                      {changePassword.isPending ? (
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      ) : (
                        <Lock className="h-4 w-4 mr-2" />
                      )}
                      {t("profile.updatePassword")}
                    </Button>
                  </div>
                </form>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Notifications */}
          <Card className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-border">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Bell className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold">{t("profile.notifications")}</h3>
                  <p className="text-xs text-muted-foreground">{t("profile.recentActivity")}</p>
                </div>
              </div>
            </div>
            <CardContent className="p-6">
              <div className="flex flex-col items-center justify-center py-6 text-center">
                <div className="h-12 w-12 rounded-xl bg-muted/50 flex items-center justify-center mb-3">
                  <Bell className="h-6 w-6 text-muted-foreground/50" />
                </div>
                <p className="text-sm text-muted-foreground">{t("profile.noNotifications")}</p>
                <p className="text-xs text-muted-foreground/60 mt-1">{t("profile.allCaughtUp")}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </motion.div>
  )
}
