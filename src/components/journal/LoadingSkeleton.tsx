import { Skeleton } from "@/components/ui/skeleton"
import { motion } from "framer-motion"

export function StatsSkeleton() {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05 }}
          className="bg-[#0f172a] border border-slate-800/50 rounded-2xl p-5"
        >
          <div className="flex items-center justify-between mb-3">
            <Skeleton className="h-8 w-8 rounded-xl" />
            <Skeleton className="h-7 w-16 rounded-lg" />
          </div>
          <Skeleton className="h-5 w-24 mb-2" />
          <Skeleton className="h-4 w-32" />
        </motion.div>
      ))}
    </div>
  )
}

export function ChartSkeleton() {
  return (
    <div className="bg-[#0f172a] border border-slate-800/50 rounded-2xl p-6">
      <Skeleton className="h-5 w-48 mb-6" />
      <Skeleton className="h-[280px] w-full rounded-xl" />
    </div>
  )
}

export function TableSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 4 }).map((_, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05 }}
          className="bg-[#0f172a] border border-slate-800/50 rounded-2xl overflow-hidden"
        >
          <div className="px-5 py-4 flex items-center justify-between">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-32" />
          </div>
          <div className="border-t border-slate-700/50 p-4 space-y-2">
            {Array.from({ length: 3 }).map((_, j) => (
              <Skeleton key={j} className="h-10 w-full rounded-lg" />
            ))}
          </div>
        </motion.div>
      ))}
    </div>
  )
}
