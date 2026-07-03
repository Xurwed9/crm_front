import { Outlet } from "react-router-dom"
import { motion } from "framer-motion"

function FloatingOrb({ className, delay = 0 }: { className: string; delay?: number }) {
  return (
    <motion.div
      className={`absolute rounded-full blur-3xl ${className}`}
      animate={{
        x: [0, 30, -20, 0],
        y: [0, -40, 20, 0],
        scale: [1, 1.1, 0.95, 1],
      }}
      transition={{
        duration: 10,
        delay,
        repeat: Infinity,
        ease: "easeInOut",
      }}
    />
  )
}

export function AuthLayout() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0a0a12] p-4">
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(91,92,246,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(91,92,246,0.03)_1px,transparent_1px)] bg-[size:64px_64px]" />

        <FloatingOrb className="-top-48 -right-48 h-96 w-96 bg-[#5b5cf6]/15" delay={0} />
        <FloatingOrb className="-bottom-48 -left-48 h-96 w-96 bg-[#22c7ff]/10" delay={3} />
        <FloatingOrb className="top-1/3 left-1/4 h-64 w-64 bg-[#ff4d6d]/5" delay={6} />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full max-w-md"
      >
        <div className="relative rounded-3xl border border-white/[0.06] bg-[#0f0f1a]/80 backdrop-blur-2xl p-8 shadow-2xl shadow-[#5b5cf6]/5">
          <div className="absolute inset-0 rounded-3xl bg-gradient-to-b from-white/[0.04] to-transparent pointer-events-none" />
          <div className="relative">
            <Outlet />
          </div>
        </div>
      </motion.div>
    </div>
  )
}
