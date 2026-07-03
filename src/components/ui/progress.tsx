import { cn } from "@/utils/cn"

interface ProgressProps {
  value: number
  className?: string
  size?: "sm" | "md"
}

export function Progress({ value, className, size = "sm" }: ProgressProps) {
  const clamped = Math.min(100, Math.max(0, value))
  const getColor = () => {
    if (clamped >= 80) return "bg-emerald-500"
    if (clamped >= 50) return "bg-amber-500"
    return "bg-rose-500"
  }

  return (
    <div
      className={cn(
        "overflow-hidden rounded-full bg-slate-700/50",
        size === "sm" ? "h-1.5" : "h-2.5",
        className
      )}
    >
      <div
        className={cn("h-full rounded-full transition-all duration-500 ease-out", getColor())}
        style={{ width: `${clamped}%` }}
      />
    </div>
  )
}
