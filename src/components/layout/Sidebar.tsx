import { useState } from "react"
import { NavLink, useLocation } from "react-router-dom"
import { motion, AnimatePresence } from "framer-motion"
import { useTranslation } from "react-i18next"
import {
  LayoutDashboard,
  Users,
  Settings,
  ChevronLeft,
  ChevronRight,
  Building2,
  UserCircle,
  GraduationCap,
  Layers,
  NotebookText,
  DollarSign,
  BarChart3,
  Bell,
  Calendar,
} from "lucide-react"
import { cn } from "@/utils/cn"
import { useAuthStore } from "@/store/authStore"

function useNavItems() {
  const { t } = useTranslation()
  const role = useAuthStore((s) => s.user?.role)

  const allNavItems = [
    { to: "/dashboard", icon: LayoutDashboard, label: t("sidebar.dashboard") },
    { to: "/groups", icon: Layers, label: t("sidebar.groups"), roles: ["admin", "teacher"] },
    { to: "/timetable", icon: Calendar, label: t("sidebar.timetable") },
    { to: "/users", icon: UserCircle, label: t("sidebar.users"), roles: ["admin"] },
    { to: "/students", icon: Users, label: t("sidebar.students"), roles: ["admin"] },
    { to: "/teachers", icon: GraduationCap, label: t("sidebar.teachers"), roles: ["admin"] },
    { to: "/courses", icon: GraduationCap, label: t("sidebar.courses"), roles: ["admin"] },
    { to: "/journal", icon: NotebookText, label: t("sidebar.journal") },
    { to: "/finance", icon: DollarSign, label: t("sidebar.finance"), roles: ["admin"] },
    { to: "/reports", icon: BarChart3, label: t("sidebar.reports"), roles: ["admin"] },
    { to: "/notifications", icon: Bell, label: t("sidebar.notifications"), roles: ["admin"] },
  ]

  const navItems = allNavItems.filter((item) => {
    if (!item.roles) return true
    return item.roles.includes(role || "")
  })

  return {
    navItems,
    bottomItems: [
      { to: "/profile", icon: UserCircle, label: t("sidebar.profile") },
      ...(role === "admin" ? [{ to: "/settings", icon: Settings, label: t("sidebar.settings") }] : []),
    ],
  }
}

interface SidebarProps {
  collapsed: boolean
  onToggle: () => void
}

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const { t } = useTranslation()
  const { navItems, bottomItems } = useNavItems()
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()

  const isActive = (path: string) => {
    if (path === "/dashboard") return location.pathname === "/dashboard"
    return location.pathname.startsWith(path)
  }

  return (
    <>
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
            onClick={() => setMobileOpen(false)}
          />
        )}
      </AnimatePresence>

      <aside
        className={cn(
          "fixed left-0 top-0 z-50 flex h-full flex-col bg-sidebar border-r border-sidebar-border transition-all duration-300 lg:fixed",
          collapsed ? "w-[72px]" : "w-[230px]",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        {/* Logo */}
        <div className={cn(
          "flex h-16 items-center border-b border-sidebar-border px-4 shrink-0",
          collapsed ? "justify-center" : "justify-start gap-3"
        )}>
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#5b5cf6] to-[#22c7ff] shadow-lg shadow-[#5b5cf6]/20">
            <Building2 className="h-5 w-5 text-white" />
          </div>
          {!collapsed && (
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-base font-bold tracking-tight text-white"
            >
              {t("sidebar.crm")}
            </motion.span>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-0.5 px-2.5 py-4 overflow-y-auto">
          {navItems.map((item) => {
            const active = isActive(item.to)
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className="block"
              >
                <div
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 relative group",
                    collapsed && "justify-center px-2",
                    active
                      ? "text-white bg-[#5b5cf6]/10"
                      : "text-[#94a3b8] hover:text-white hover:bg-white/5"
                  )}
                >
                  {active && (
                    <motion.div
                      layoutId="sidebarGlow"
                      className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-full bg-gradient-to-b from-[#5b5cf6] to-[#22c7ff] shadow-[0_0_8px_rgba(91,92,246,0.5)]"
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    />
                  )}
                  <item.icon className={cn(
                    "h-5 w-5 shrink-0 transition-colors",
                    active ? "text-[#5b5cf6]" : "text-[#94a3b8] group-hover:text-white"
                  )} />
                  {!collapsed && (
                    <span>{item.label}</span>
                  )}
                </div>
              </NavLink>
            )
          })}
        </nav>

        {/* Bottom items */}
        <div className="border-t border-sidebar-border px-2.5 py-2">
          {bottomItems.map((item) => {
            const active = isActive(item.to)
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className="block"
              >
                <div
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 group",
                    collapsed && "justify-center px-2",
                    active
                      ? "text-white bg-[#5b5cf6]/10"
                      : "text-[#94a3b8] hover:text-white hover:bg-white/5"
                  )}
                >
                  <item.icon className={cn(
                    "h-5 w-5 shrink-0 transition-colors",
                    active ? "text-[#5b5cf6]" : "text-[#94a3b8] group-hover:text-white"
                  )} />
                  {!collapsed && <span>{item.label}</span>}
                </div>
              </NavLink>
            )
          })}

          {/* Collapse toggle */}
          <button
            onClick={onToggle}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 w-full group mt-1",
              collapsed && "justify-center px-2",
              "text-[#94a3b8] hover:text-white hover:bg-white/5"
            )}
          >
            <div className="h-5 w-5 flex items-center justify-center">
              {collapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </div>
            {!collapsed && <span>{t("sidebar.collapse")}</span>}
          </button>
        </div>
      </aside>

      {/* Mobile hamburger */}
      <button
        className="fixed left-4 top-4 z-50 flex h-9 w-9 items-center justify-center rounded-xl bg-[#141c2b] border border-white/10 shadow-lg lg:hidden"
        onClick={() => setMobileOpen(!mobileOpen)}
        aria-label="Toggle sidebar"
      >
        <svg className="h-5 w-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={mobileOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
        </svg>
      </button>
    </>
  )
}
