import { useEffect, useState } from "react"
import { motion } from "framer-motion"

const BASE_HOUR = 8
const HOUR_HEIGHT = 80
const TOTAL_HOURS = 12

interface CurrentTimeLineProps {
  visible: boolean
}

export function CurrentTimeLine({ visible }: CurrentTimeLineProps) {
  const [now, setNow] = useState(new Date())

  useEffect(() => {
    const tick = () => setNow(new Date())
    const id = setInterval(tick, 30000)
    return () => clearInterval(id)
  }, [])

  if (!visible) return null

  const hours = now.getHours()
  const minutes = now.getMinutes()
  const totalMinutes = hours * 60 + minutes
  const baseMinutes = BASE_HOUR * 60
  const offset = ((totalMinutes - baseMinutes) / 60) * HOUR_HEIGHT

  if (totalMinutes < baseMinutes || totalMinutes > baseMinutes + TOTAL_HOURS * 60) return null

  return (
    <div
      className="absolute left-0 right-0 z-30 pointer-events-none"
      style={{ top: `${offset}px` }}
    >
      <div className="flex items-center">
        <motion.div
          className="h-2.5 w-2.5 rounded-full bg-rose-500 shadow-lg shadow-rose-500/60 shrink-0 ml-[-5px]"
          animate={{ scale: [1, 1.4, 1] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        />
        <div className="h-[2px] w-full bg-gradient-to-r from-rose-500/80 to-rose-500/10" />
      </div>
    </div>
  )
}
