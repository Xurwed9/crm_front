import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { Users, TrendingUp, ClipboardCheck, Award } from "lucide-react"
import { cn } from "@/utils/cn"

interface Stats {
  totalStudents: number
  presentToday: number
  avgScore: number
  attendancePct: number
}

function AnimatedCounter({ value, suffix = "" }: { value: number; suffix?: string }) {
  const [display, setDisplay] = useState(0)

  useEffect(() => {
    if (value === display) return
    const duration = 800
    const steps = 30
    const increment = (value - display) / steps
    let current = display
    let step = 0

    const timer = setInterval(() => {
      step++
      current += increment
      if (step >= steps) {
        setDisplay(value)
        clearInterval(timer)
      } else {
        setDisplay(Math.round(current))
      }
    }, duration / steps)

    return () => clearInterval(timer)
  }, [value, display])

  return (
    <span>
      {display}{suffix}
    </span>
  )
}

export function StatisticsCards({ stats }: { stats: Stats }) {
  const cards = [
    {
      label: "Total Students",
      value: stats.totalStudents,
      suffix: "",
      icon: Users,
      gradient: "from-cyan-500/20 to-blue-500/10",
      border: "border-cyan-500/20",
      iconColor: "text-cyan-400",
    },
    {
      label: "Present Today",
      value: stats.presentToday,
      suffix: "",
      icon: ClipboardCheck,
      gradient: "from-emerald-500/20 to-emerald-600/10",
      border: "border-emerald-500/20",
      iconColor: "text-emerald-400",
    },
    {
      label: "Average Score",
      value: Math.round(stats.avgScore),
      suffix: "%",
      icon: TrendingUp,
      gradient: "from-cyan-500/20 to-cyan-600/10",
      border: "border-cyan-500/20",
      iconColor: "text-cyan-400",
    },
    {
      label: "Attendance",
      value: Math.round(stats.attendancePct),
      suffix: "%",
      icon: Award,
      gradient: "from-amber-500/20 to-amber-600/10",
      border: "border-amber-500/20",
      iconColor: "text-amber-400",
    },
  ]

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card, i) => (
        <motion.div
          key={card.label}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.06, duration: 0.35 }}
          className={cn(
            "relative overflow-hidden bg-[#0f172a] border border-slate-800/50 rounded-2xl p-5",
            "hover:border-slate-700/50 transition-all duration-250"
          )}
        >
          <div className={cn("absolute inset-0 bg-gradient-to-br opacity-50", card.gradient)} />
          <div className="relative">
            <div className="flex items-center justify-between mb-3">
              <div className={cn("p-2 rounded-xl bg-slate-800/50 border", card.border)}>
                <card.icon className={cn("h-4 w-4", card.iconColor)} />
              </div>
              <span className="text-2xl font-bold text-white tabular-nums">
                <AnimatedCounter value={card.value} suffix={card.suffix} />
              </span>
            </div>
            <p className="text-sm text-slate-400">{card.label}</p>
          </div>
        </motion.div>
      ))}
    </div>
  )
}
