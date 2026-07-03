import { useState } from "react"
import { useTranslation } from "react-i18next"
import { motion } from "framer-motion"
import { useParams, useNavigate } from "react-router-dom"
import {
  ArrowLeft, Loader2, Mail, MessageSquare, Send, Clock, Calendar,
  Trash2, AlertTriangle, CheckCircle2, XCircle, RefreshCw, Bell,
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
  DialogDescription, DialogFooter,
} from "@/components/ui/dialog"
import {
  useNotificationLogDetailQuery, useDeleteNotificationLog,
} from "@/hooks/useNotifications"

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1, y: 0,
    transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] as const },
  },
}

function getChannelIcon(channel: string) {
  switch (channel) {
    case "email": return <Mail className="h-4 w-4" />
    case "sms": return <MessageSquare className="h-4 w-4" />
    case "telegram": return <Send className="h-4 w-4" />
    default: return <Send className="h-4 w-4" />
  }
}

function getChannelColor(channel: string) {
  switch (channel) {
    case "email": return "bg-blue-500/10 text-blue-600 border-blue-200"
    case "sms": return "bg-emerald-500/10 text-emerald-600 border-emerald-200"
    case "telegram": return "bg-sky-500/10 text-sky-600 border-sky-200"
    default: return "bg-gray-500/10 text-gray-600 border-gray-200"
  }
}

function getStatusStyle(status: string) {
  const styles: Record<string, { color: string; icon: any }> = {
    sent: { color: "bg-emerald-500/10 text-emerald-600 border-emerald-200", icon: CheckCircle2 },
    delivered: { color: "bg-blue-500/10 text-blue-600 border-blue-200", icon: CheckCircle2 },
    failed: { color: "bg-red-500/10 text-red-600 border-red-200", icon: XCircle },
    pending: { color: "bg-amber-500/10 text-amber-600 border-amber-200", icon: RefreshCw },
  }
  return styles[status] || { color: "bg-gray-500/10 text-gray-600 border-gray-200", icon: Bell }
}

export function NotificationDetail() {
  const { t } = useTranslation()
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const notificationId = parseInt(id || "0")
  const [deleteOpen, setDeleteOpen] = useState(false)

  const { data: notification, isLoading } = useNotificationLogDetailQuery(notificationId)
  const deleteNotification = useDeleteNotificationLog()

  const handleDelete = async () => {
    await deleteNotification.mutateAsync(notificationId)
    setDeleteOpen(false)
    navigate("/notifications/logs")
  }

  if (isLoading) {
    return (
      <div className="space-y-6 pb-8">
        <div className="flex items-center gap-4">
          <Skeleton className="h-12 w-12 rounded-2xl" />
          <div className="space-y-2">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-40" />
          </div>
        </div>
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <Card className="rounded-2xl border bg-card/50 backdrop-blur-sm">
              <div className="px-6 py-4 border-b">
                <Skeleton className="h-6 w-40" />
              </div>
              <CardContent className="p-6 space-y-4">
                <Skeleton className="h-16 w-full rounded-xl" />
                <Skeleton className="h-16 w-full rounded-xl" />
                <Skeleton className="h-24 w-full rounded-xl" />
              </CardContent>
            </Card>
          </div>
          <div className="space-y-6">
            <Card className="rounded-2xl border bg-card/50 backdrop-blur-sm">
              <div className="px-6 py-4 border-b">
                <Skeleton className="h-6 w-24" />
              </div>
              <CardContent className="p-6 space-y-4">
                <Skeleton className="h-12 w-full rounded-xl" />
                <Skeleton className="h-12 w-full rounded-xl" />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    )
  }

  if (!notification) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <AlertTriangle className="h-8 w-8 text-rose-500" />
          <p className="text-lg font-medium">{t("notifications.detail.notFound")}</p>
          <Button variant="outline" onClick={() => navigate("/notifications/logs")} className="rounded-xl">
            <ArrowLeft className="h-4 w-4 mr-2" />
            {t("notifications.detail.backToNotifications")}
          </Button>
        </div>
      </div>
    )
  }

  const StatusIcon = getStatusStyle(notification.status).icon
  const statusColor = getStatusStyle(notification.status).color
  const channelColor = getChannelColor(notification.channel)
  const recipientInitial = notification.recipient?.charAt(0)?.toUpperCase() || "?"

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 pb-8">
      {/* Header */}
      <motion.div variants={fadeUp} initial="hidden" animate="visible" className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg shadow-violet-500/20 ring-1 ring-white/10">
              <Bell className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-3xl font-bold tracking-tight">{t("notifications.detail.title")}</h1>
                <Badge variant="outline" className={`rounded-full text-xs px-3 py-0.5 flex items-center gap-1.5 ${statusColor}`}>
                  <StatusIcon className="h-3.5 w-3.5" />
                  {notification.status_display || notification.status}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">{t("notifications.detail.to")} {notification.recipient}</p>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => navigate("/notifications/logs")} className="rounded-xl">
            <ArrowLeft className="h-4 w-4 mr-2" />
            {t("notifications.detail.back")}
          </Button>
          <Button variant="destructive" size="sm" onClick={() => setDeleteOpen(true)} className="rounded-xl">
            <Trash2 className="h-4 w-4 mr-2" />
            {t("notifications.detail.delete")}
          </Button>
        </div>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Content */}
        <motion.div variants={fadeUp} initial="hidden" animate="visible" className="lg:col-span-2 space-y-6">
          {/* Subject & Body */}
          <Card className="rounded-2xl border bg-card/50 backdrop-blur-sm overflow-hidden shadow-sm">
            <div className="bg-gradient-to-r from-violet-500/5 to-purple-500/5 px-6 py-4 border-b">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-violet-600" />
                {notification.subject}
              </h2>
            </div>
            <CardContent className="p-6">
              {notification.body ? (
                <div className="bg-muted/30 rounded-xl p-5 border border-border/50 font-mono text-sm leading-relaxed whitespace-pre-wrap">
                  {notification.body}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground italic">{t("notifications.detail.noMessageBody")}</p>
              )}
            </CardContent>
          </Card>

          {/* Error Message */}
          {notification.error_message && (
            <motion.div variants={fadeUp} initial="hidden" animate="visible">
              <Card className="rounded-2xl border border-red-200 bg-red-50/50 dark:bg-red-950/20 backdrop-blur-sm overflow-hidden shadow-sm">
                <div className="bg-gradient-to-r from-red-500/5 to-rose-500/5 px-6 py-4 border-b border-red-200">
                  <h2 className="text-lg font-semibold flex items-center gap-2 text-red-600">
                    <AlertTriangle className="h-5 w-5" />
                    {t("notifications.detail.error")}
                  </h2>
                </div>
                <CardContent className="p-6">
                  <p className="text-sm text-red-600 dark:text-red-400">{notification.error_message}</p>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </motion.div>

        {/* Sidebar */}
        <motion.div variants={fadeUp} initial="hidden" animate="visible" className="space-y-6">
          {/* Recipient Card */}
          <Card className="rounded-2xl border bg-card/50 backdrop-blur-sm overflow-hidden shadow-sm">
            <div className="bg-gradient-to-r from-violet-500/5 to-purple-500/5 px-6 py-4 border-b">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <Bell className="h-5 w-5 text-violet-600" />
                {t("notifications.detail.recipient")}
              </h2>
            </div>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="h-14 w-14 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg shadow-lg">
                  {recipientInitial}
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-lg truncate">{notification.recipient}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Meta Card */}
          <Card className="rounded-2xl border bg-card/50 backdrop-blur-sm overflow-hidden shadow-sm">
            <div className="bg-gradient-to-r from-violet-500/5 to-purple-500/5 px-6 py-4 border-b">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <Clock className="h-5 w-5 text-violet-600" />
                {t("notifications.detail.details")}
              </h2>
            </div>
            <CardContent className="p-6 space-y-4">
              <div className="flex items-center gap-3">
                <Send className="h-5 w-5 text-muted-foreground shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">{t("notifications.detail.channel")}</p>
                  <Badge variant="outline" className={`rounded-full text-xs px-2.5 py-0.5 flex items-center gap-1.5 w-fit mt-0.5 ${channelColor}`}>
                    {getChannelIcon(notification.channel)}
                    {notification.channel_display || notification.channel}
                  </Badge>
                </div>
              </div>

              <Separator />

              <div className="flex items-center gap-3">
                <Bell className="h-5 w-5 text-muted-foreground shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">{t("notifications.detail.eventType")}</p>
                  <Badge variant="secondary" className="rounded-full text-xs px-2.5 py-0.5 mt-0.5">
                    {notification.event_type_display || notification.event_type}
                  </Badge>
                </div>
              </div>

              <Separator />

              <div className="flex items-center gap-3">
                <Calendar className="h-5 w-5 text-muted-foreground shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">{t("notifications.detail.sentAt")}</p>
                  <p className="font-medium text-sm">{notification.sent_at || "-"}</p>
                </div>
              </div>

              <Separator />

              <div className="flex items-center gap-3">
                <Clock className="h-5 w-5 text-muted-foreground shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">{t("notifications.detail.createdAt")}</p>
                  <p className="font-medium text-sm">{notification.created_at || "-"}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Delete Dialog */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent className="rounded-2xl sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Trash2 className="h-5 w-5 text-rose-500" />
              {t("notifications.detail.deleteTitle")}
            </DialogTitle>
            <DialogDescription>
              {t("notifications.detail.deleteDescription")}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 mt-4">
            <Button variant="outline" onClick={() => setDeleteOpen(false)} className="rounded-xl">
              {t("notifications.detail.cancel")}
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={deleteNotification.isPending}
              className="rounded-xl"
            >
              {deleteNotification.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <Trash2 className="h-4 w-4 mr-2" />
              )}
              {t("notifications.detail.delete")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  )
}
