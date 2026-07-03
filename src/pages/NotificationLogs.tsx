import { useState, useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useNavigate } from "react-router-dom"
import { useTranslation } from "react-i18next"
import {
  Bell, Search, Loader2, Trash2, ChevronLeft, ChevronRight,
  ArrowLeft, Mail, MessageSquare, Send, CheckCircle2,
  AlertTriangle, XCircle, Clock, Inbox, RefreshCw,
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
  DialogDescription, DialogFooter,
} from "@/components/ui/dialog"
import { useNotificationLogs, useDeleteNotificationLog } from "@/hooks/useNotifications"
import { ITEMS_PER_PAGE } from "@/utils/constants"
import type { NotificationLog } from "@/types/notifications"

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05 },
  },
}

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1, y: 0,
    transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] as const },
  },
}

const cardItem = {
  hidden: { opacity: 0, y: 20, scale: 0.97 },
  visible: {
    opacity: 1, y: 0, scale: 1,
    transition: { duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] as const },
  },
}

function getChannelIcon(channel: string) {
  switch (channel) {
    case "email": return <Mail className="h-4 w-4" />
    case "sms": return <MessageSquare className="h-4 w-4" />
    case "telegram": return <Send className="h-4 w-4" />
    default: return <Bell className="h-4 w-4" />
  }
}

function getChannelBg(channel: string) {
  switch (channel) {
    case "email": return "bg-blue-500/10 text-blue-600"
    case "sms": return "bg-emerald-500/10 text-emerald-600"
    case "telegram": return "bg-sky-500/10 text-sky-600"
    default: return "bg-gray-500/10 text-gray-600"
  }
}

function getStatusBadge(status: string) {
  const styles: Record<string, string> = {
    sent: "bg-emerald-500/10 text-emerald-600 border-emerald-200/50",
    pending: "bg-amber-500/10 text-amber-600 border-amber-200/50",
    failed: "bg-rose-500/10 text-rose-600 border-rose-200/50",
    queued: "bg-blue-500/10 text-blue-600 border-blue-200/50",
  }
  return styles[status] || "bg-gray-500/10 text-gray-600 border-gray-200/50"
}

function getStatusIcon(status: string) {
  switch (status) {
    case "sent": return <CheckCircle2 className="h-3.5 w-3.5" />
    case "pending": return <Clock className="h-3.5 w-3.5" />
    case "failed": return <XCircle className="h-3.5 w-3.5" />
    case "queued": return <AlertTriangle className="h-3.5 w-3.5" />
    default: return <Bell className="h-3.5 w-3.5" />
  }
}

function formatDate(dateStr: string) {
  if (!dateStr) return "-"
  const d = new Date(dateStr)
  return d.toLocaleDateString("en-US", {
    month: "short", day: "numeric", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  })
}

function getInitial(name: string) {
  return name?.charAt(0)?.toUpperCase() || "?"
}

export function NotificationLogs() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(1)
  const [channelFilter, setChannelFilter] = useState<string>("all")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [deleteId, setDeleteId] = useState<number | null>(null)
  const [deleteOpen, setDeleteOpen] = useState(false)

  const { data, isLoading } = useNotificationLogs({
    page,
    search: search || undefined,
    channel: channelFilter !== "all" ? channelFilter : undefined,
    status: statusFilter !== "all" ? statusFilter : undefined,
  })

  const deleteNotification = useDeleteNotificationLog()

  const logs: NotificationLog[] = data?.results || []
  const totalCount = data?.count || 0
  const totalPages = Math.ceil(totalCount / ITEMS_PER_PAGE)

  const stats = useMemo(() => {
    const sent = logs.filter((l) => l.status === "sent").length
    const failed = logs.filter((l) => l.status === "failed").length
    const pending = logs.filter((l) => l.status === "pending" || l.status === "queued").length
    return { sent, failed, pending, total: logs.length }
  }, [logs])

  const handleDelete = async () => {
    if (deleteId === null) return
    await deleteNotification.mutateAsync(deleteId)
    setDeleteOpen(false)
    setDeleteId(null)
  }

  const handleCardClick = (id: number | undefined) => {
    if (id) navigate(`/notifications/logs/${id}`)
  }

  const SkeletonCard = () => (
    <Card className="rounded-2xl border bg-card/50 backdrop-blur-sm overflow-hidden">
      <CardContent className="p-5 space-y-4">
        <div className="flex items-center gap-3">
          <Skeleton className="h-10 w-10 rounded-xl" />
          <div className="space-y-2 flex-1">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-3 w-20" />
          </div>
        </div>
        <div className="space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-3 w-3/4" />
        </div>
        <div className="flex items-center justify-between">
          <Skeleton className="h-6 w-16 rounded-full" />
          <Skeleton className="h-3 w-24" />
        </div>
      </CardContent>
    </Card>
  )

  if (isLoading) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 pb-8">
        <div className="flex items-center gap-3 mb-1">
          <Skeleton className="h-12 w-12 rounded-2xl" />
          <div>
            <Skeleton className="h-8 w-48 mb-2" />
            <Skeleton className="h-4 w-32" />
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i} className="rounded-2xl border bg-card/50 backdrop-blur-sm">
              <CardContent className="p-4 flex items-center gap-3">
                <Skeleton className="h-10 w-10 rounded-xl" />
                <div>
                  <Skeleton className="h-3 w-16 mb-2" />
                  <Skeleton className="h-5 w-8" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6 pb-8"
    >
      {/* Header */}
      <motion.div
        variants={fadeUp}
        initial="hidden"
        animate="visible"
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/20 ring-1 ring-white/10">
              <Bell className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                {t("notifications.logs.title")}
              </h1>
              <p className="text-sm text-muted-foreground">{t("notifications.logs.subtitle")}</p>
            </div>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate("/notifications")}
          className="rounded-xl"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          {t("notifications.logs.backToNotifications")}
        </Button>
      </motion.div>

      {/* KPI Stats */}
      <motion.div
        variants={fadeUp}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-3 gap-3"
      >
        <Card className="rounded-2xl border bg-card/50 backdrop-blur-sm shadow-sm">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">{t("notifications.logs.sent")}</p>
              <p className="text-lg font-bold text-emerald-600">{stats.sent}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-2xl border bg-card/50 backdrop-blur-sm shadow-sm">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-rose-500/10 flex items-center justify-center">
              <XCircle className="h-5 w-5 text-rose-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">{t("notifications.logs.failed")}</p>
              <p className="text-lg font-bold text-rose-600">{stats.failed}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-2xl border bg-card/50 backdrop-blur-sm shadow-sm">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-amber-500/10 flex items-center justify-center">
              <Clock className="h-5 w-5 text-amber-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">{t("notifications.logs.pending")}</p>
              <p className="text-lg font-bold text-amber-600">{stats.pending}</p>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Search & Filters */}
      <motion.div
        variants={fadeUp}
        initial="hidden"
        animate="visible"
        className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-card/50 backdrop-blur-sm rounded-2xl border p-3 shadow-sm"
      >
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={t("notifications.logs.searchPlaceholder")}
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1) }}
            className="pl-9 rounded-xl h-9 text-sm"
          />
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={channelFilter}
            onChange={(e) => { setChannelFilter(e.target.value); setPage(1) }}
            className="h-9 rounded-xl border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30"
          >
            <option value="all">{t("notifications.logs.allChannels")}</option>
            <option value="email">{t("notifications.logs.email")}</option>
            <option value="sms">{t("notifications.logs.sms")}</option>
            <option value="telegram">{t("notifications.logs.telegram")}</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1) }}
            className="h-9 rounded-xl border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30"
          >
            <option value="all">{t("notifications.logs.allStatuses")}</option>
            <option value="sent">{t("notifications.logs.sent")}</option>
            <option value="pending">{t("notifications.logs.pending")}</option>
            <option value="failed">{t("notifications.logs.failed")}</option>
            <option value="queued">{t("notifications.logs.queued")}</option>
          </select>
          {(search || channelFilter !== "all" || statusFilter !== "all") && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => { setSearch(""); setChannelFilter("all"); setStatusFilter("all"); setPage(1) }}
              className="rounded-xl h-9 text-xs"
            >
              <RefreshCw className="h-3.5 w-3.5 mr-1.5" />
              {t("notifications.logs.reset")}
            </Button>
          )}
        </div>
      </motion.div>

      {/* Notification Cards Grid */}
      <AnimatePresence mode="wait">
        {logs.length === 0 ? (
          <motion.div
            key="empty"
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            exit={{ opacity: 0, y: -10 }}
            className="flex flex-col items-center justify-center py-20 text-center"
          >
            <div className="h-20 w-20 rounded-3xl bg-muted/50 flex items-center justify-center mb-5 ring-1 ring-white/10">
              <Inbox className="h-10 w-10 text-muted-foreground/40" />
            </div>
            <h3 className="text-lg font-semibold mb-1">{t("notifications.logs.noNotifications")}</h3>
            <p className="text-sm text-muted-foreground max-w-sm">
              {search || channelFilter !== "all" || statusFilter !== "all"
                ? t("notifications.logs.adjustFilters")
                : t("notifications.logs.noLogsYet")}
            </p>
          </motion.div>
        ) : (
          <motion.div
            key="grid"
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            <AnimatePresence>
              {logs.map((log) => (
                <motion.div
                  key={log.id}
                  variants={cardItem}
                  layout
                  whileHover={{ y: -4, transition: { duration: 0.2 } }}
                >
                  <Card
                    className="rounded-2xl border bg-card/50 backdrop-blur-sm shadow-sm cursor-pointer overflow-hidden group relative transition-shadow duration-300 hover:shadow-md hover:shadow-blue-500/5"
                    onClick={() => handleCardClick(log.id)}
                  >
                    <CardContent className="p-5">
                      {/* Top row: Channel icon + Delete */}
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${getChannelBg(log.channel)}`}>
                            {getChannelIcon(log.channel)}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold truncate max-w-[180px]">
                              {log.recipient}
                            </p>
                            <span className="text-[11px] text-muted-foreground uppercase tracking-wider">
                              {log.channel_display || log.channel}
                            </span>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 rounded-lg text-muted-foreground/50 hover:text-rose-500 hover:bg-rose-500/10 opacity-0 group-hover:opacity-100 transition-opacity -mr-1 -mt-1"
                          onClick={(e) => {
                            e.stopPropagation()
                            if (log.id) {
                              setDeleteId(log.id)
                              setDeleteOpen(true)
                            }
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>

                      {/* Subject */}
                      <p className="text-sm font-medium mb-3 line-clamp-2 leading-snug">
                        {log.subject}
                      </p>

                      {/* Badges row */}
                      <div className="flex items-center flex-wrap gap-2 mb-3">
                        <Badge
                          variant="outline"
                          className="rounded-full text-[11px] px-2.5 py-0.5 font-normal border-purple-200/50 bg-purple-500/5 text-purple-600"
                        >
                          {log.event_type_display || log.event_type}
                        </Badge>
                        <Badge
                          variant="outline"
                          className={`rounded-full text-[11px] px-2.5 py-0.5 font-normal flex items-center gap-1 ${getStatusBadge(log.status)}`}
                        >
                          {getStatusIcon(log.status)}
                          {log.status_display || log.status}
                        </Badge>
                      </div>

                      {/* Timestamp */}
                      <p className="text-xs text-muted-foreground">
                        {formatDate(log.sent_at)}
                      </p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Pagination */}
      {totalPages > 1 && (
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          className="flex items-center justify-center gap-2 pt-4"
        >
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1}
            className="rounded-xl h-9 w-9 p-0"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <Button
              key={p}
              variant={page === p ? "default" : "outline"}
              size="sm"
              onClick={() => setPage(p)}
              className="rounded-xl h-9 w-9 p-0 text-xs"
            >
              {p}
            </Button>
          ))}
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page >= totalPages}
            className="rounded-xl h-9 w-9 p-0"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </motion.div>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent className="rounded-2xl sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Trash2 className="h-5 w-5 text-rose-500" />
              {t("notifications.logs.deleteTitle")}
            </DialogTitle>
            <DialogDescription>
              {t("notifications.logs.deleteDescription")}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 mt-4">
            <Button
              variant="outline"
              onClick={() => setDeleteOpen(false)}
              className="rounded-xl"
            >
              {t("notifications.logs.cancel")}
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
              {t("notifications.logs.delete")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  )
}
