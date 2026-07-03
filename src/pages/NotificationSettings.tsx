import { useState, useEffect } from "react"
import { useTranslation } from "react-i18next"
import { motion, AnimatePresence } from "framer-motion"
import { useNavigate } from "react-router-dom"
import { Settings, Mail, MessageSquare, Send, ArrowLeft, Loader2 } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { useNotificationSettings, useUpdateNotificationSettings } from "@/hooks/useNotifications"
import type { NotificationSettings as NotificationSettingsType } from "@/types/notifications"

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { ease: [0.4, 0, 0.2, 1] as const, duration: 0.4 },
  },
}

export function NotificationSettings() {
  const { t } = useTranslation()
  const navigate = useNavigate()

  const channels = [
    {
      key: "email_enabled" as const,
      icon: Mail,
      title: t("notifications.settings.emailTitle"),
      description: t("notifications.settings.emailDescription"),
    },
    {
      key: "sms_enabled" as const,
      icon: MessageSquare,
      title: t("notifications.settings.smsTitle"),
      description: t("notifications.settings.smsDescription"),
    },
    {
      key: "telegram_enabled" as const,
      icon: Send,
      title: t("notifications.settings.telegramTitle"),
      description: t("notifications.settings.telegramDescription"),
    },
  ]
  const { data: settings, isLoading } = useNotificationSettings()
  const updateSettings = useUpdateNotificationSettings()

  const [form, setForm] = useState<NotificationSettingsType>({
    email_enabled: false,
    sms_enabled: false,
    telegram_enabled: false,
    telegram_chat_id: "",
  })

  useEffect(() => {
    if (settings) {
      setForm(settings)
    }
  }, [settings])

  const handleToggle = (key: "email_enabled" | "sms_enabled" | "telegram_enabled") => (checked: boolean) => {
    setForm((prev) => ({ ...prev, [key]: checked }))
  }

  const handleSave = () => {
    updateSettings.mutate(form)
  }

  const hasChanges = !!settings && JSON.stringify(form) !== JSON.stringify(settings)

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-10 w-32" />
          <div className="flex items-center gap-3">
            <Skeleton className="h-12 w-12 rounded-xl" />
            <div className="space-y-2">
              <Skeleton className="h-6 w-56" />
              <Skeleton className="h-4 w-40" />
            </div>
          </div>
        </div>
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-24 w-full rounded-xl" />
        ))}
      </div>
    )
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="max-w-2xl mx-auto space-y-6"
    >
      <motion.div variants={itemVariants}>
        <Button
          variant="ghost"
          onClick={() => navigate("/notifications")}
          className="mb-4 -ml-2 text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          {t("notifications.settings.back")}
        </Button>
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 shadow-lg shadow-blue-500/20">
            <Settings className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              {t("notifications.settings.title")}
            </h1>
            <p className="text-sm text-muted-foreground">
              {t("notifications.settings.subtitle")}
            </p>
          </div>
        </div>
      </motion.div>

      <motion.div variants={itemVariants} className="space-y-4">
        {channels.map(({ key, icon: Icon, title, description }) => (
          <motion.div
            key={key}
            layout
            transition={{ ease: [0.4, 0, 0.2, 1] as const, duration: 0.3 }}
          >
            <Card className="backdrop-blur-xl bg-white/5 dark:bg-black/20 border border-white/10 hover:border-white/20 transition-all duration-300 shadow-sm hover:shadow-md">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="p-2.5 rounded-lg bg-gradient-to-br from-blue-500/10 to-purple-600/10 border border-blue-500/20">
                      <Icon className="h-5 w-5 text-blue-400" />
                    </div>
                    <div>
                      <h3 className="font-semibold">{title}</h3>
                      <p className="text-sm text-muted-foreground">{description}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <motion.div
                      className="flex items-center gap-2"
                      animate={{ opacity: 1 }}
                      transition={{ ease: [0.4, 0, 0.2, 1] as const, duration: 0.2 }}
                    >
                      <motion.div
                        animate={{
                          scale: form[key] ? 1 : 0.6,
                          opacity: form[key] ? 1 : 0.4,
                        }}
                        transition={{ ease: [0.4, 0, 0.2, 1] as const, duration: 0.2 }}
                        className={`h-2.5 w-2.5 rounded-full ${
                          form[key]
                            ? "bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]"
                            : "bg-muted-foreground/30"
                        }`}
                      />
                      <span className="text-sm font-medium tabular-nums">
                        {form[key] ? t("notifications.settings.enabled") : t("notifications.settings.disabled")}
                      </span>
                    </motion.div>
                    <Switch
                      checked={form[key]}
                      onCheckedChange={handleToggle(key)}
                    />
                  </div>
                </div>

                <AnimatePresence>
                  {key === "telegram_enabled" && form.telegram_enabled && (
                    <motion.div
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ ease: [0.4, 0, 0.2, 1] as const, duration: 0.3 }}
                    >
                      <div className="mt-4 pt-4 border-t border-white/10">
                        <Input
                          id="telegram_chat_id"
                          label={t("notifications.settings.telegramChatId")}
                          placeholder={t("notifications.settings.telegramChatIdPlaceholder")}
                          value={form.telegram_chat_id}
                          onChange={(e) =>
                            setForm((prev) => ({ ...prev, telegram_chat_id: e.target.value }))
                          }
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      <motion.div variants={itemVariants} className="flex justify-end">
        <Button
          onClick={handleSave}
          disabled={updateSettings.isPending || !hasChanges}
          size="lg"
          className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 transition-all duration-300 disabled:opacity-50"
        >
          {updateSettings.isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              {t("notifications.settings.saving")}
            </>
          ) : (
            t("notifications.settings.save")
          )}
        </Button>
      </motion.div>
    </motion.div>
  )
}
