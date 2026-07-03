import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Mail, Eye, EyeOff, Loader2, Trash2, Save, Plus } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Skeleton } from "@/components/ui/skeleton"
import { DeleteConfirmDialog } from "@/components/settings/DeleteConfirmDialog"
import { useTranslation } from "react-i18next"
import { useSMTP, useCreateSMTP, useUpdateSMTP, useDeleteSMTP } from "@/hooks/useSettings"
import type { SMTP } from "@/types/settings"

const smtpSchema = z.object({
  host: z.string().min(1, "Host is required"),
  port: z.coerce.number().min(1, "Port must be at least 1").max(65535, "Port must be at most 65535"),
  use_tls: z.boolean(),
  host_user: z.string().min(1, "Username is required"),
  host_password: z.string().min(1, "Password is required"),
  from_email: z.string().min(1, "Email is required").email("Invalid email address"),
})

type SMTPForm = z.infer<typeof smtpSchema>

export function SMTPSection() {
  const { t } = useTranslation()
  const { data: smtp, isLoading } = useSMTP()
  const createSMTP = useCreateSMTP()
  const updateSMTP = useUpdateSMTP()
  const deleteSMTP = useDeleteSMTP()

  const [showForm, setShowForm] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)

  const isPending = createSMTP.isPending || updateSMTP.isPending || deleteSMTP.isPending

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<SMTPForm>({
    resolver: zodResolver(smtpSchema) as any,
    defaultValues: {
      host: "",
      port: 587,
      use_tls: true,
      host_user: "",
      host_password: "",
      from_email: "",
    },
  })

  const useTls = watch("use_tls")

  useEffect(() => {
    if (smtp) {
      reset({
        host: smtp.host,
        port: smtp.port,
        use_tls: smtp.use_tls,
        host_user: smtp.host_user,
        host_password: smtp.host_password,
        from_email: smtp.from_email,
      })
      setShowForm(true)
    }
  }, [smtp, reset])

  const onSubmit = (data: SMTPForm) => {
    if (smtp) {
      updateSMTP.mutate(data)
    } else {
      createSMTP.mutate(data, {
        onSuccess: () => setShowForm(false),
      })
    }
  }

  const handleDelete = () => {
    deleteSMTP.mutate(undefined, {
      onSuccess: () => {
        setDeleteOpen(false)
        setShowForm(false)
      },
    })
  }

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
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </CardContent>
      </Card>
    )
  }

  if (!smtp && !showForm) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5 text-primary" />
            {t("settings.smtp.title")}
          </CardTitle>
          <CardDescription>
            {t("settings.smtp.description")}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center py-8 text-center">
          <Mail className="h-12 w-12 text-muted-foreground/50 mb-4" />
          <p className="text-muted-foreground mb-4">{t("settings.smtp.noConfig")}</p>
          <Button onClick={() => setShowForm(true)}>
            <Plus className="mr-2 h-4 w-4" />
            {t("settings.smtp.configure")}
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Mail className="h-5 w-5 text-primary" />
          {t("settings.smtp.title")}
        </CardTitle>
        <CardDescription>
          {t("settings.smtp.description")}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            id="host"
            label={t("settings.smtp.host")}
            placeholder={t("settings.smtp.hostPlaceholder")}
            error={errors.host?.message}
            {...register("host")}
            disabled={isPending}
          />

          <Input
            id="port"
            label={t("settings.smtp.port")}
            type="number"
            placeholder={t("settings.smtp.portPlaceholder")}
            error={errors.port?.message}
            {...register("port")}
            disabled={isPending}
          />

          <div className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#111827] px-4 py-3">
            <div className="space-y-0.5">
              <Label htmlFor="use_tls">{t("settings.smtp.useTls")}</Label>
              <p className="text-xs text-muted-foreground">{t("settings.smtp.tlsDescription")}</p>
            </div>
            <Switch
              id="use_tls"
              checked={useTls}
              onCheckedChange={(v) => setValue("use_tls", v)}
              disabled={isPending}
            />
          </div>

          <Input
            id="host_user"
            label={t("settings.smtp.username")}
            placeholder={t("settings.smtp.usernamePlaceholder")}
            error={errors.host_user?.message}
            {...register("host_user")}
            disabled={isPending}
          />

          <div className="space-y-2">
            <Label htmlFor="host_password">{t("settings.smtp.password")}</Label>
            <div className="relative">
              <Input
                id="host_password"
                type={showPassword ? "text" : "password"}
                placeholder={t("settings.smtp.passwordPlaceholder")}
                error={errors.host_password?.message}
                {...register("host_password")}
                disabled={isPending}
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-white transition-colors"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <Input
            id="from_email"
            label={t("settings.smtp.fromEmail")}
            type="email"
            placeholder={t("settings.smtp.fromEmailPlaceholder")}
            error={errors.from_email?.message}
            {...register("from_email")}
            disabled={isPending}
          />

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
                  {smtp ? t("common.update") : t("common.save")}
                </>
              )}
            </Button>

            {smtp && (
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
          loading={deleteSMTP.isPending}
          title={t("settings.smtp.deleteTitle")}
          description={t("settings.smtp.deleteDescription")}
        />
      </CardContent>
    </Card>
  )
}
