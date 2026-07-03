import { useState, useEffect, useCallback } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { MessageCircle, Copy, Eye, EyeOff, Check, Loader2, Trash2, Save, Plus } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { DeleteConfirmDialog } from "@/components/settings/DeleteConfirmDialog"
import { useTranslation } from "react-i18next"
import { useTelegramBot, useCreateTelegramBot, useUpdateTelegramBot, useDeleteTelegramBot } from "@/hooks/useSettings"

const telegramBotSchema = z.object({
  bot_token: z.string().min(1, "Bot token is required"),
  chat_id: z.string().min(1, "Chat ID is required"),
  is_active: z.boolean(),
})

type TelegramBotForm = z.infer<typeof telegramBotSchema>

export function TelegramBotSection() {
  const { t } = useTranslation()
  const { data: bot, isLoading } = useTelegramBot()
  const createBot = useCreateTelegramBot()
  const updateBot = useUpdateTelegramBot()
  const deleteBot = useDeleteTelegramBot()

  const [showForm, setShowForm] = useState(false)
  const [showToken, setShowToken] = useState(false)
  const [copied, setCopied] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)

  const isPending = createBot.isPending || updateBot.isPending || deleteBot.isPending

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<TelegramBotForm>({
    resolver: zodResolver(telegramBotSchema),
    defaultValues: {
      bot_token: "",
      chat_id: "",
      is_active: true,
    },
  })

  const isActive = watch("is_active")

  useEffect(() => {
    if (bot) {
      reset({
        bot_token: bot.bot_token,
        chat_id: bot.chat_id,
        is_active: bot.is_active,
      })
      setShowForm(true)
    }
  }, [bot, reset])

  const onSubmit = (data: TelegramBotForm) => {
    if (bot) {
      updateBot.mutate(data)
    } else {
      createBot.mutate(data, {
        onSuccess: () => setShowForm(false),
      })
    }
  }

  const handleDelete = () => {
    deleteBot.mutate(undefined, {
      onSuccess: () => {
        setDeleteOpen(false)
        setShowForm(false)
      },
    })
  }

  const handleCopy = useCallback(async () => {
    const token = watch("bot_token")
    if (!token) return
    try {
      await navigator.clipboard.writeText(token)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // clipboard api not available
    }
  }, [watch])

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-72" />
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </CardContent>
      </Card>
    )
  }

  if (!bot && !showForm) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5 text-primary" />
            {t("settings.telegramBot.title")}
          </CardTitle>
          <CardDescription>
            {t("settings.telegramBot.description")}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center py-8 text-center">
          <MessageCircle className="h-12 w-12 text-muted-foreground/50 mb-4" />
          <p className="text-muted-foreground mb-4">{t("settings.telegramBot.noBot")}</p>
          <Button onClick={() => setShowForm(true)}>
            <Plus className="mr-2 h-4 w-4" />
            {t("settings.telegramBot.configure")}
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageCircle className="h-5 w-5 text-primary" />
          {t("settings.telegramBot.title")}
        </CardTitle>
        <CardDescription>
          {t("settings.telegramBot.description")}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="bot_token">{t("settings.telegramBot.botToken")}</Label>
            <div className="relative">
              <Input
                id="bot_token"
                type={showToken ? "text" : "password"}
                placeholder={t("settings.telegramBot.botTokenPlaceholder")}
                error={errors.bot_token?.message}
                {...register("bot_token")}
                disabled={isPending}
                className="pr-20"
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setShowToken(!showToken)}
                  className="text-muted-foreground hover:text-white transition-colors p-0.5"
                  tabIndex={-1}
                >
                  {showToken ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="text-muted-foreground hover:text-white transition-colors p-0.5"
                  tabIndex={-1}
                >
                  {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
                </button>
              </div>
            </div>
          </div>

          <Input
            id="chat_id"
            label={t("settings.telegramBot.chatId")}
            placeholder={t("settings.telegramBot.chatIdPlaceholder")}
            error={errors.chat_id?.message}
            {...register("chat_id")}
            disabled={isPending}
          />

          <div className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#111827] px-4 py-3">
            <div className="flex items-center gap-3">
              <div className="space-y-0.5">
                <Label htmlFor="is_active">{t("settings.telegramBot.status")}</Label>
                <p className="text-xs text-muted-foreground">
                  {isActive ? t("settings.telegramBot.activeDescription") : t("settings.telegramBot.pausedDescription")}
                </p>
              </div>
              <Badge variant={isActive ? "success" : "secondary"}>
                {isActive ? t("settings.telegramBot.active") : t("settings.telegramBot.inactive")}
              </Badge>
            </div>
            <Switch
              id="is_active"
              checked={isActive}
              onCheckedChange={(v) => setValue("is_active", v)}
              disabled={isPending}
            />
          </div>

          <div className="flex gap-3 pt-2">
            <Button type="submit" disabled={isPending}>
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {t("common.saving")}
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  {bot ? t("common.update") : t("common.save")}
                </>
              )}
            </Button>

            {bot && (
              <Button
                type="button"
                variant="destructive"
                onClick={() => setDeleteOpen(true)}
                disabled={isPending}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                {t("common.delete")}
              </Button>
            )}
          </div>
        </form>

        <DeleteConfirmDialog
          open={deleteOpen}
          onOpenChange={setDeleteOpen}
          onConfirm={handleDelete}
          loading={deleteBot.isPending}
          title={t("settings.telegramBot.deleteTitle")}
          description={t("settings.telegramBot.deleteDescription")}
        />
      </CardContent>
    </Card>
  )
}
