import { useState, useMemo } from "react"
import { motion } from "framer-motion"
import { useNavigate } from "react-router-dom"
import {
  Bell, Mail, MessageSquare, Send, Settings, Plus,
  CheckCircle2, XCircle, Clock, ArrowRight, Loader2,
  RefreshCw, BarChart3, Inbox,
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { useNotificationLogs } from "@/hooks/useNotifications"

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { transition: { staggerChildren: 0.08 } },
}

const statCardVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.95 },
  visible: (i: number) => ({
    opacity: 1, y: 0, scale: 1,
    transition: { delay: i * 0.07, duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] as const },
  }),
}

const cardVariants = {
  hidden: { opacity: 0, y: 24, scale: 0.97 },
  visible: {
    opacity: 1, y: 0, scale: 1,
    transition: { duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] as const },
  },
  hover: { y: -6, transition: { duration: 0.25 } },
}

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1, y: 0,
    transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] as const },
  },
}

function AnimatedCounter({ value, suffix = "" }: { value: number; suffix?: string }) {
  const display = useMemo(() => {
    if (value >= 1_000_000) return (value / 1_000_000).toFixed(1) + "M" + suffix
    if (value >= 1_000) return (value / 1_000).toFixed(1) + "K" + suffix
    return value.toLocaleString() + suffix
  }, [value, suffix])
  return <span>{display}</span>
}

const moduleCards = [
  {
    title: "Notification Logs",
    description: "View all sent notifications, filter by status, channel, and date",
    icon: Inbox,
    path: "/notifications/logs",
    gradient: "from-blue-500 to-cyan-600",
    shadow: "shadow-blue-500/20",
  },
  {
    title: "Compose Notification",
    description: "Send email, SMS, or Telegram notifications to recipients",
    icon: Plus,
    path: "/notifications/compose",
    gradient: "from-emerald-500 to-teal-600",
    shadow: "shadow-emerald-500/20",
  },
  {
    title: "Notification Settings",
    description: "Configure email, SMS, and Telegram notification channels",
    icon: Settings,
    path: "/notifications/settings",
    gradient: "from-purple-500 to-violet-600",
    shadow: "shadow-purple-500/20",
  },
]

export function NotificationsDashboard() {
  const navigate = useNavigate()
  const [page] = useState(1)

  const { data, isLoading } = useNotificationLogs({ page })

  const logs = data?.results || []

  const stats = useMemo(() => {
    const sent = logs.filter((l) => l.status === "sent").length
    const failed = logs.filter((l) => l.status === "failed").length
    const pending = logs.filter((l) => l.status === "pending" || l.status === "queued").length
    const email = logs.filter((l) => l.channel === "email").length
    const sms = logs.filter((l) => l.channel === "sms").length
    const telegram = logs.filter((l) => l.channel === "telegram").length
    return {
      total: data?.count || logs.length,
      sent, failed, pending, email, sms, telegram,
    }
  }, [logs, data?.count])

  const recentLogs = useMemo(() => logs.slice(0, 5), [logs])

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 pb-8">
      {/* Header */}
      <motion.div variants={fadeUp} initial="hidden" animate="visible" className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/20 ring-1 ring-white/10">
              <Bell className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Notification Center
              </h1>
              <p className="text-sm text-muted-foreground">Communication hub for crm.omuz.tj</p>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={() => navigate("/notifications/compose")}
            className="rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 shadow-lg shadow-blue-500/20"
          >
            <Plus className="h-4 w-4 mr-2" />
            Compose
          </Button>
        </div>
      </motion.div>

      {/* Stats Cards */}
      {isLoading ? (
        <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
      ) : (
        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
          <motion.div custom={0} variants={statCardVariants}>
            <Card className="relative overflow-hidden rounded-2xl border-0 bg-gradient-to-br from-blue-500 to-cyan-600 text-white shadow-xl shadow-blue-500/20">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="h-8 w-8 rounded-lg bg-white/20 flex items-center justify-center backdrop-blur-sm">
                    <Bell className="h-4 w-4" />
                  </div>
                </div>
                <p className="text-[10px] opacity-80 font-medium">Total</p>
                <p className="text-xl font-bold mt-0.5"><AnimatedCounter value={stats.total} /></p>
              </CardContent>
              <div className="absolute -bottom-4 -right-4 h-20 w-20 rounded-full bg-white/5" />
            </Card>
          </motion.div>
          <motion.div custom={1} variants={statCardVariants}>
            <Card className="relative overflow-hidden rounded-2xl border-0 bg-gradient-to-br from-emerald-500 to-emerald-600 text-white shadow-xl shadow-emerald-500/20">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="h-8 w-8 rounded-lg bg-white/20 flex items-center justify-center backdrop-blur-sm">
                    <CheckCircle2 className="h-4 w-4" />
                  </div>
                </div>
                <p className="text-[10px] opacity-80 font-medium">Sent</p>
                <p className="text-xl font-bold mt-0.5"><AnimatedCounter value={stats.sent} /></p>
              </CardContent>
              <div className="absolute -bottom-4 -right-4 h-20 w-20 rounded-full bg-white/5" />
            </Card>
          </motion.div>
          <motion.div custom={2} variants={statCardVariants}>
            <Card className="relative overflow-hidden rounded-2xl border-0 bg-gradient-to-br from-rose-500 to-pink-600 text-white shadow-xl shadow-rose-500/20">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="h-8 w-8 rounded-lg bg-white/20 flex items-center justify-center backdrop-blur-sm">
                    <XCircle className="h-4 w-4" />
                  </div>
                </div>
                <p className="text-[10px] opacity-80 font-medium">Failed</p>
                <p className="text-xl font-bold mt-0.5"><AnimatedCounter value={stats.failed} /></p>
              </CardContent>
              <div className="absolute -bottom-4 -right-4 h-20 w-20 rounded-full bg-white/5" />
            </Card>
          </motion.div>
          <motion.div custom={3} variants={statCardVariants}>
            <Card className="relative overflow-hidden rounded-2xl border-0 bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-xl shadow-amber-500/20">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="h-8 w-8 rounded-lg bg-white/20 flex items-center justify-center backdrop-blur-sm">
                    <Clock className="h-4 w-4" />
                  </div>
                </div>
                <p className="text-[10px] opacity-80 font-medium">Pending</p>
                <p className="text-xl font-bold mt-0.5"><AnimatedCounter value={stats.pending} /></p>
              </CardContent>
              <div className="absolute -bottom-4 -right-4 h-20 w-20 rounded-full bg-white/5" />
            </Card>
          </motion.div>
          <motion.div custom={4} variants={statCardVariants}>
            <Card className="relative overflow-hidden rounded-2xl border-0 bg-gradient-to-br from-violet-500 to-purple-600 text-white shadow-xl shadow-violet-500/20">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="h-8 w-8 rounded-lg bg-white/20 flex items-center justify-center backdrop-blur-sm">
                    <Mail className="h-4 w-4" />
                  </div>
                </div>
                <p className="text-[10px] opacity-80 font-medium">Email</p>
                <p className="text-xl font-bold mt-0.5"><AnimatedCounter value={stats.email} /></p>
              </CardContent>
              <div className="absolute -bottom-4 -right-4 h-20 w-20 rounded-full bg-white/5" />
            </Card>
          </motion.div>
          <motion.div custom={5} variants={statCardVariants}>
            <Card className="relative overflow-hidden rounded-2xl border-0 bg-gradient-to-br from-sky-500 to-blue-600 text-white shadow-xl shadow-sky-500/20">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="h-8 w-8 rounded-lg bg-white/20 flex items-center justify-center backdrop-blur-sm">
                    <MessageSquare className="h-4 w-4" />
                  </div>
                </div>
                <p className="text-[10px] opacity-80 font-medium">SMS</p>
                <p className="text-xl font-bold mt-0.5"><AnimatedCounter value={stats.sms} /></p>
              </CardContent>
              <div className="absolute -bottom-4 -right-4 h-20 w-20 rounded-full bg-white/5" />
            </Card>
          </motion.div>
        </motion.div>
      )}

      {/* Module Cards */}
      <motion.div variants={fadeUp} initial="hidden" animate="visible">
        <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {moduleCards.map((mod, idx) => (
            <motion.div
              key={mod.path}
              variants={cardVariants}
              custom={idx}
              whileHover="hover"
              className="rounded-2xl border bg-card/50 backdrop-blur-sm overflow-hidden shadow-sm cursor-pointer group"
              onClick={() => navigate(mod.path)}
            >
              <div className="p-5">
                <div className="flex items-start justify-between mb-4">
                  <div className={`h-12 w-12 rounded-xl bg-gradient-to-br ${mod.gradient} flex items-center justify-center shadow-lg ${mod.shadow}`}>
                    <mod.icon className="h-6 w-6 text-white" />
                  </div>
                  <ArrowRight className="h-5 w-5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <h3 className="font-semibold mb-1">{mod.title}</h3>
                <p className="text-sm text-muted-foreground line-clamp-2">{mod.description}</p>
              </div>
              <div className={`h-1 w-0 group-hover:w-full transition-all duration-500 bg-gradient-to-r ${mod.gradient}`} />
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Recent Notifications */}
      <motion.div variants={fadeUp} initial="hidden" animate="visible">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Recent Notifications</h2>
          <Button variant="ghost" size="sm" className="rounded-xl text-xs" onClick={() => navigate("/notifications/logs")}>
            View All
            <ArrowRight className="h-3.5 w-3.5 ml-1" />
          </Button>
        </div>
        <div className="rounded-2xl border bg-card/50 backdrop-blur-sm overflow-hidden shadow-sm">
          {isLoading ? (
            <div className="p-6 space-y-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-16 rounded-xl" />
              ))}
            </div>
          ) : recentLogs.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">
              <Bell className="h-10 w-10 mx-auto mb-2 opacity-30" />
              <p>No notifications yet</p>
              <Button variant="outline" size="sm" className="rounded-xl mt-3" onClick={() => navigate("/notifications/compose")}>
                <Plus className="h-4 w-4 mr-2" />
                Send your first notification
              </Button>
            </div>
          ) : (
            <div className="divide-y">
              {recentLogs.map((log, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="flex items-center gap-4 p-4 hover:bg-muted/30 transition-colors cursor-pointer"
                  onClick={() => navigate(`/notifications/logs/${log.id || idx + 1}`)}
                >
                  <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${
                    log.channel === "email" ? "bg-blue-500/10 text-blue-600" :
                    log.channel === "sms" ? "bg-emerald-500/10 text-emerald-600" :
                    "bg-purple-500/10 text-purple-600"
                  }`}>
                    {log.channel === "email" ? <Mail className="h-5 w-5" /> :
                     log.channel === "sms" ? <MessageSquare className="h-5 w-5" /> :
                     <Send className="h-5 w-5" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{log.subject}</p>
                    <p className="text-xs text-muted-foreground truncate">{log.recipient}</p>
                  </div>
                  <Badge variant="outline" className={`rounded-full text-xs px-2.5 py-0.5 ${
                    log.status === "sent" ? "bg-emerald-500/10 text-emerald-600 border-emerald-200" :
                    log.status === "failed" ? "bg-rose-500/10 text-rose-600 border-rose-200" :
                    log.status === "pending" ? "bg-amber-500/10 text-amber-600 border-amber-200" :
                    "bg-blue-500/10 text-blue-600 border-blue-200"
                  }`}>
                    {log.status_display || log.status}
                  </Badge>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}
