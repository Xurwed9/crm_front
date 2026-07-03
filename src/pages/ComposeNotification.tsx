import { useTranslation } from "react-i18next"
import { useState } from "react"
import { motion } from "framer-motion"
import { useNavigate } from "react-router-dom"
import {
  Send, Mail, MessageSquare, Loader2, ArrowLeft,
  Eye, X, CheckCircle2,
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useSendNotification } from "@/hooks/useNotifications"
import toast from "react-hot-toast"

type Channel = "email" | "sms" | "telegram"

interface FormState {
  recipient: string
  channel: Channel
  subject: string
  body: string
}

const channels: { value: Channel; labelKey: string; icon: typeof Mail; placeholderKey: string }[] = [
  { value: "email", labelKey: "compose.email", icon: Mail, placeholderKey: "compose.emailPlaceholder" },
  { value: "sms", labelKey: "compose.sms", icon: MessageSquare, placeholderKey: "compose.smsPlaceholder" },
  { value: "telegram", labelKey: "compose.telegram", icon: Send, placeholderKey: "compose.telegramPlaceholder" },
]

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1, y: 0,
    transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] as const },
  },
}

const stagger = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, ease: [0.25, 0.46, 0.45, 0.94] as const },
  },
}

const initialForm: FormState = {
  recipient: "",
  channel: "email",
  subject: "",
  body: "",
}

export function ComposeNotification() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const sendNotification = useSendNotification()

  const [form, setForm] = useState<FormState>(initialForm)
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({})

  const isSubmitting = sendNotification.isPending

  const validate = (): boolean => {
    const errs: Partial<Record<keyof FormState, string>> = {}
    if (!form.recipient.trim()) errs.recipient = t("compose.recipientRequired")
    if (!form.subject.trim()) errs.subject = t("compose.subjectRequired")
    if (!form.body.trim()) errs.body = t("compose.bodyRequired")
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const updateField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return

    try {
      await sendNotification.mutateAsync({
        recipient: form.recipient.trim(),
        channel: form.channel,
        subject: form.subject.trim(),
        body: form.body.trim(),
      })
      toast.success(t("compose.sentSuccess"))
      navigate("/notifications/logs")
    } catch {
      // handled by mutation onError
    }
  }

  const activeChannel = channels.find((c) => c.value === form.channel)!

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 pb-8 max-w-3xl mx-auto">
      {/* Header */}
      <motion.div variants={fadeUp} initial="hidden" animate="visible" className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 mb-1">
          <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/20 ring-1 ring-white/10">
            <Send className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              {t("compose.title")}
            </h1>
            <p className="text-sm text-muted-foreground">
              {t("compose.subtitle")}
            </p>
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={() => navigate(-1)} className="rounded-xl">
          <ArrowLeft className="h-4 w-4 mr-2" />
          {t("compose.cancel")}
        </Button>
      </motion.div>

      {/* Form */}
      <motion.form onSubmit={handleSubmit} variants={stagger} initial="hidden" animate="visible">
        <Card className="rounded-2xl border bg-card/50 backdrop-blur-sm overflow-hidden shadow-sm">
          <div className="bg-gradient-to-r from-blue-500/5 to-purple-500/5 px-6 py-4 border-b">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Send className="h-5 w-5 text-blue-600" />
              {t("compose.messageDetails")}
            </h2>
          </div>
          <CardContent className="p-6 space-y-5">
            {/* Channel Selector */}
            <motion.div variants={fadeUp} className="space-y-2">
              <Label className="text-sm font-medium">{t("compose.channel")}</Label>
              <div className="grid grid-cols-3 gap-3">
                {channels.map((ch) => {
                  const Icon = ch.icon
                  const isActive = form.channel === ch.value
                  return (
                    <button
                      key={ch.value}
                      type="button"
                      onClick={() => updateField("channel", ch.value)}
                      className={`flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all duration-200 ${
                        isActive
                          ? "border-blue-500 bg-blue-50 dark:bg-blue-500/10 shadow-sm"
                          : "border-muted hover:border-muted-foreground/30"
                      }`}
                    >
                      <Icon className={`h-6 w-6 ${isActive ? "text-blue-600" : "text-muted-foreground"}`} />
                      <span className={`text-xs font-medium ${isActive ? "text-blue-600" : "text-muted-foreground"}`}>
                        {t(ch.labelKey)}
                      </span>
                      {isActive && (
                        <Badge variant="default" className="h-5 px-1.5 text-[10px] bg-blue-600">
                          {t("compose.active")}
                        </Badge>
                      )}
                    </button>
                  )
                })}
              </div>
            </motion.div>

            {/* Recipient */}
            <motion.div variants={fadeUp} className="space-y-2">
              <Label htmlFor="recipient" className="text-sm font-medium">{t("compose.recipient")}</Label>
              <Input
                id="recipient"
                type="text"
                placeholder={t(activeChannel.placeholderKey)}
                value={form.recipient}
                onChange={(e) => updateField("recipient", e.target.value)}
                error={errors.recipient}
                className={`rounded-xl ${errors.recipient ? "border-rose-300" : ""}`}
              />
            </motion.div>

            {/* Subject */}
            <motion.div variants={fadeUp} className="space-y-2">
              <Label htmlFor="subject" className="text-sm font-medium">{t("compose.subject")}</Label>
              <Input
                id="subject"
                type="text"
                placeholder={t("compose.subjectPlaceholder")}
                value={form.subject}
                onChange={(e) => updateField("subject", e.target.value)}
                error={errors.subject}
                className={`rounded-xl ${errors.subject ? "border-rose-300" : ""}`}
              />
            </motion.div>

            {/* Message Body */}
            <motion.div variants={fadeUp} className="space-y-2">
              <Label htmlFor="body" className="text-sm font-medium">{t("compose.messageBody")}</Label>
              <textarea
                id="body"
                rows={6}
                placeholder={t("compose.messagePlaceholder")}
                value={form.body}
                onChange={(e) => updateField("body", e.target.value)}
                className={`flex w-full rounded-xl border bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 resize-none transition-all duration-200 ${
                  errors.body ? "border-rose-300 focus-visible:ring-rose-300" : "border-input"
                }`}
              />
              {errors.body && <p className="text-xs text-rose-500">{errors.body}</p>}
            </motion.div>

            {/* Preview Panel */}
            <motion.div variants={fadeUp} className="bg-gradient-to-r from-blue-500/5 to-purple-500/5 rounded-xl p-4 border border-blue-200/30 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Eye className="h-4 w-4 text-blue-600" />
                  <span className="text-sm font-medium">{t("compose.preview")}</span>
                </div>
                <Badge variant="secondary" className="text-[10px] uppercase tracking-wider">
                  {t(activeChannel.labelKey)}
                </Badge>
              </div>
              <div className="bg-background/80 rounded-lg p-3 space-y-2 text-sm border">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <span className="font-medium text-foreground">{t("compose.to")}</span>
                  {form.recipient || <span className="italic">{t("compose.notSpecified")}</span>}
                </div>
                <div className="flex items-start gap-2 text-muted-foreground">
                  <span className="font-medium text-foreground shrink-0">{t("compose.subjectLabel")}:</span>
                  <span>{form.subject || <span className="italic">{t("compose.notSpecified")}</span>}</span>
                </div>
                <div className="border-t pt-2 mt-2">
                  <p className="text-sm whitespace-pre-wrap min-h-[3lh]">
                    {form.body || <span className="italic text-muted-foreground">{t("compose.bodyPlaceholder")}</span>}
                  </p>
                </div>
              </div>
            </motion.div>
          </CardContent>
        </Card>

        {/* Actions */}
        <motion.div variants={fadeUp} className="flex justify-end gap-3 mt-6">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate(-1)}
            className="rounded-xl"
          >
            <X className="h-4 w-4 mr-2" />
            {t("compose.cancel")}
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting}
            className="rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 shadow-lg shadow-blue-500/20 min-w-[160px]"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                {t("compose.sending")}
              </>
            ) : (
              <>
                <Send className="h-4 w-4 mr-2" />
                {t("compose.sendNotification")}
              </>
            )}
          </Button>
        </motion.div>
      </motion.form>
    </motion.div>
  )
}
