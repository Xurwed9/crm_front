import { useTranslation } from "react-i18next"
import { motion } from "framer-motion"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Loader2, Shield, Building2, MapPin, DoorOpen, Clock, Mail, MessageCircle, Database, Settings2 } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useChangePassword } from "@/hooks/useAuth"
import { OrganizationSection } from "@/components/settings/OrganizationSection"
import { BranchesSection } from "@/components/settings/BranchesSection"
import { RoomsSection } from "@/components/settings/RoomsSection"
import { LessonTimesSection } from "@/components/settings/LessonTimesSection"
import { SMTPSection } from "@/components/settings/SMTPSection"
import { TelegramBotSection } from "@/components/settings/TelegramBotSection"
import { BackupSection } from "@/components/settings/BackupSection"

const tabs = [
  { value: "organization", labelKey: "settings.tabOrganization", icon: Building2 },
  { value: "branches", labelKey: "settings.tabBranches", icon: MapPin },
  { value: "rooms", labelKey: "settings.tabRooms", icon: DoorOpen },
  { value: "lesson-times", labelKey: "settings.tabLessonTimes", icon: Clock },
  { value: "smtp", labelKey: "settings.tabSmtp", icon: Mail },
  { value: "telegram", labelKey: "settings.tabTelegram", icon: MessageCircle },
  { value: "backup", labelKey: "settings.tabBackup", icon: Database },
  { value: "security", labelKey: "settings.tabSecurity", icon: Shield },
]

export function SettingsPage() {
  const { t } = useTranslation()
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
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PasswordForm>({
    resolver: zodResolver(passwordSchema),
  })

  const onSubmit = (data: PasswordForm) => {
    changePassword.mutate(
      { old_password: data.old_password, new_password: data.new_password },
      { onSuccess: () => reset() }
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex items-center gap-3">
        <div className="p-2.5 rounded-xl bg-gradient-to-br from-[#5b5cf6]/20 to-[#22c7ff]/20">
          <Settings2 className="h-6 w-6 text-[#5b5cf6]" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">{t("settings.title")}</h1>
          <p className="text-sm text-[#94a3b8]">{t("settings.subtitle")}</p>
        </div>
      </div>

      <Tabs defaultValue="organization" className="space-y-6">
        <div className="sticky top-0 z-10 -mx-4 px-4 py-2 bg-[#0b1018]/90 backdrop-blur-xl">
          <TabsList className="w-full flex-nowrap overflow-x-auto gap-1 bg-white/[0.04] border border-white/[0.08] p-1 rounded-xl">
            {tabs.map((tab) => (
              <TabsTrigger
                key={tab.value}
                value={tab.value}
                className="flex items-center gap-2 px-4 py-2 whitespace-nowrap data-[state=active]:bg-[#5b5cf6]/20 data-[state=active]:text-[#5b5cf6]"
              >
                <tab.icon className="h-4 w-4" />
                <span className="text-sm">{t(tab.labelKey)}</span>
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        <TabsContent value="organization" className="mt-0">
          <OrganizationSection />
        </TabsContent>

        <TabsContent value="branches" className="mt-0">
          <BranchesSection />
        </TabsContent>

        <TabsContent value="rooms" className="mt-0">
          <RoomsSection />
        </TabsContent>

        <TabsContent value="lesson-times" className="mt-0">
          <LessonTimesSection />
        </TabsContent>

        <TabsContent value="smtp" className="mt-0">
          <SMTPSection />
        </TabsContent>

        <TabsContent value="telegram" className="mt-0">
          <TelegramBotSection />
        </TabsContent>

        <TabsContent value="backup" className="mt-0">
          <BackupSection />
        </TabsContent>

        <TabsContent value="security" className="mt-0 space-y-6">
          <Card className="bg-card/50 backdrop-blur-sm rounded-2xl border border-white/[0.08] shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-[#5b5cf6]" />
                {t("settings.changePassword")}
              </CardTitle>
              <CardDescription>{t("settings.updatePassword")}</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-w-md">
                <Input
                  id="old_password"
                  label={t("settings.currentPassword")}
                  type="password"
                  error={errors.old_password?.message}
                  {...register("old_password")}
                />
                <Input
                  id="new_password"
                  label={t("settings.newPassword")}
                  type="password"
                  error={errors.new_password?.message}
                  {...register("new_password")}
                />
                <Input
                  id="confirm_password"
                  label={t("settings.confirmPassword")}
                  type="password"
                  error={errors.confirm_password?.message}
                  {...register("confirm_password")}
                />
                <Button type="submit" disabled={changePassword.isPending}>
                  {changePassword.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {t("settings.changing")}
                    </>
                  ) : (
                    t("settings.changePassword")
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </motion.div>
  )
}
