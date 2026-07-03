import { motion } from "framer-motion"
import { BookOpen, Plus } from "lucide-react"

interface EmptyStateProps {
  onAction?: () => void
}

export function EmptyState({ onAction }: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-24 px-6"
    >
      <div className="relative mb-6">
        <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/20 to-blue-500/20 rounded-full blur-3xl" />
        <div className="relative bg-[#0f172a] border border-slate-700/50 rounded-full p-5">
          <BookOpen className="h-12 w-12 text-slate-600" />
        </div>
      </div>
      <h3 className="text-lg font-semibold text-slate-200 mb-1">
        No journal data
      </h3>
      <p className="text-sm text-slate-500 mb-6 text-center max-w-sm">
        There are no lessons or students in this period yet. Create a journal entry to get started.
      </p>
      {onAction && (
        <button
          onClick={onAction}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-cyan-600 rounded-xl hover:bg-cyan-500 transition-all duration-200 shadow-lg shadow-cyan-500/20"
        >
          <Plus className="h-4 w-4" />
          Create Journal
        </button>
      )}
    </motion.div>
  )
}

export function ErrorState({ onRetry }: { onRetry?: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-24 px-6"
    >
      <div className="bg-rose-500/10 border border-rose-500/20 rounded-2xl p-6 mb-4 text-center max-w-md">
        <div className="text-3xl mb-2">!</div>
        <h3 className="text-base font-semibold text-rose-300 mb-1">
          Failed to load journal
        </h3>
        <p className="text-sm text-rose-400/70">
          Something went wrong while fetching the data. Please try again.
        </p>
      </div>
      {onRetry && (
        <button
          onClick={onRetry}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-slate-700 rounded-xl hover:bg-slate-600 transition-all duration-200"
        >
          Retry
        </button>
      )}
    </motion.div>
  )
}
