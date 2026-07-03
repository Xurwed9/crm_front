import { useEffect, useRef, useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Building2, Upload, Loader2, ImageIcon } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { useTranslation } from "react-i18next"
import { useOrganization, useCreateOrganization, useUpdateOrganization } from "@/hooks/useSettings"
import type { Organization, OrganizationCreate, OrganizationUpdate } from "@/types/settings"

const organizationSchema = z.object({
  name: z.string().min(1, "Name is required"),
})

type OrganizationForm = z.infer<typeof organizationSchema>

export function OrganizationSection() {
  const { t } = useTranslation()
  const { data: org, isLoading } = useOrganization()
  const createOrg = useCreateOrganization()
  const updateOrg = useUpdateOrganization()

  const [logoFile, setLogoFile] = useState<File | null>(null)
  const [logoPreview, setLogoPreview] = useState<string | null>(null)
  const initialized = useRef(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<OrganizationForm>({
    resolver: zodResolver(organizationSchema),
    defaultValues: { name: "" },
  })

  useEffect(() => {
    if (org && !initialized.current) {
      reset({ name: org.name })
      if (org.logo) {
        setLogoPreview(org.logo)
      }
      initialized.current = true
    }
  }, [org, reset])

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setLogoFile(file)
      setLogoPreview(URL.createObjectURL(file))
    }
  }

  const onSubmit = (data: OrganizationForm) => {
    const payload: OrganizationCreate = { name: data.name }
    if (logoFile) {
      payload.logo = logoFile
    }

    if (org) {
      updateOrg.mutate({ id: org.id, data: payload as unknown as OrganizationUpdate })
    } else {
      createOrg.mutate(payload)
    }
  }

  const isPending = createOrg.isPending || updateOrg.isPending

  if (isLoading) {
    return (
      <Card className="bg-card/50 backdrop-blur-sm rounded-2xl border border-white/[0.08] shadow-sm">
        <CardHeader>
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-72 mt-2" />
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-10 w-full rounded-xl" />
          <Skeleton className="h-24 w-full rounded-xl" />
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="bg-card/50 backdrop-blur-sm rounded-2xl border border-white/[0.08] shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Building2 className="h-5 w-5 text-[#5b5cf6]" />
          {t("settings.organization.title")}
        </CardTitle>
        <CardDescription>{t("settings.organization.description")}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <Input
            id="org-name"
            label={t("settings.organization.nameLabel")}
            placeholder={t("settings.organization.namePlaceholder")}
            error={errors.name?.message}
            {...register("name")}
          />

          <div className="space-y-2">
            <Label>{t("settings.organization.logo")}</Label>
            <div className="flex items-center gap-4">
              <div
                className="relative flex h-24 w-24 items-center justify-center rounded-xl border border-dashed border-white/[0.08] bg-white/[0.02] overflow-hidden cursor-pointer hover:border-white/[0.15] transition-colors"
                onClick={() => document.getElementById("logo-upload")?.click()}
              >
                {logoPreview ? (
                  <img
                    src={logoPreview}
                    alt="Logo preview"
                    className="h-full w-full object-contain p-2"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-1 text-[#94a3b8]">
                    <ImageIcon className="h-8 w-8" />
                    <span className="text-[10px]">{t("settings.organization.noLogo")}</span>
                  </div>
                )}
              </div>
              <div className="flex flex-col gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => document.getElementById("logo-upload")?.click()}
                >
                  <Upload className="h-4 w-4" />
                  {t("settings.organization.uploadLogo")}
                </Button>
                <p className="text-xs text-[#94a3b8]">
                  {t("settings.organization.logoHint")}
                </p>
              </div>
              <input
                id="logo-upload"
                type="file"
                accept="image/png,image/jpeg,image/svg+xml"
                className="hidden"
                onChange={handleLogoChange}
              />
            </div>
          </div>

          <Button type="submit" disabled={isPending}>
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {t("common.saving")}
              </>
            ) : org ? (
              t("settings.organization.updateButton")
            ) : (
              t("settings.organization.createButton")
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
