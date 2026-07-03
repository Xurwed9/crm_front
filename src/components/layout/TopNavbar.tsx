import { useState, useRef, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { motion, AnimatePresence } from "framer-motion"
import { useTranslation } from "react-i18next"
import {
  LogOut, User, Settings, Bell, Moon, Sun, Globe, ChevronDown,
} from "lucide-react"
import { useAuthStore } from "@/store/authStore"
import { useThemeStore } from "@/store/themeStore"
import { useLanguageStore } from "@/store/languageStore"
import { useLogout, useChangeLanguage } from "@/hooks/useAuth"
import { useNotificationLogs } from "@/hooks/useNotifications"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { API_BASE_URL, LANGUAGES } from "@/utils/constants"

export function TopNavbar() {
  const { t } = useTranslation()
  const user = useAuthStore((s) => s.user)
  const logoutMutation = useLogout()
  const changeLanguage = useChangeLanguage()
  const setLanguage = useLanguageStore((s) => s.setLanguage)
  const navigate = useNavigate()
  const { theme, toggleTheme } = useThemeStore()
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [langOpen, setLangOpen] = useState(false)
  const userMenuRef = useRef<HTMLDivElement>(null)
  const langRef = useRef<HTMLDivElement>(null)

  const isAdmin = user?.role === "admin"
  const { data: notifData } = useNotificationLogs(
    { page: 1, status: "pending" },
    { enabled: isAdmin },
  )
  const notifCount = notifData?.count ?? 0

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) setUserMenuOpen(false)
      if (langRef.current && !langRef.current.contains(e.target as Node)) setLangOpen(false)
    }
    document.addEventListener("mousedown", handleClick)
    return () => document.removeEventListener("mousedown", handleClick)
  }, [])

  const initials = user?.full_name
    ? user.full_name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : "U"

  const avatarUrl = user?.image
    ? user.image.startsWith("http") ? user.image : `${API_BASE_URL}${user.image}`
    : undefined

  const currentLang = LANGUAGES.find(
    (l) => l.code === (user?.language || "en"),
  ) || LANGUAGES[0]

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-end gap-2 border-b border-border bg-card px-4 lg:px-6">
      {/* Language */}
      <div ref={langRef} className="relative">
        <button
          onClick={() => setLangOpen(!langOpen)}
          className="h-9 px-3 rounded-xl bg-muted/30 hover:bg-muted/50 border border-border flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-all"
        >
          <Globe className="h-4 w-4" />
          <span className="hidden sm:inline text-xs font-medium">{currentLang.label.split(" ")[0]}</span>
          <ChevronDown className={`h-3 w-3 transition-transform ${langOpen ? "rotate-180" : ""}`} />
        </button>
        <AnimatePresence>
          {langOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className="absolute right-0 top-full mt-1.5 z-50 bg-popover border border-border rounded-xl shadow-xl p-1 min-w-[130px]"
            >
              {LANGUAGES.map((l) => (
                <button
                  key={l.code}
                  onClick={() => {
                    setLanguage(l.code)
                    changeLanguage.mutate(l.code)
                    setLangOpen(false)
                  }}
                  disabled={changeLanguage.isPending}
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                    currentLang.code === l.code
                      ? "text-primary bg-primary/10"
                      : "text-muted-foreground hover:text-foreground hover:bg-accent"
                  }`}
                >
                  <span>{l.flag}</span>
                  <span>{l.label}</span>
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Theme toggle */}
      <button
        onClick={toggleTheme}
        className="h-9 w-9 rounded-xl bg-muted/30 hover:bg-muted/50 border border-border flex items-center justify-center text-muted-foreground hover:text-foreground transition-all"
        title={theme === "dark" ? t("navbar.lightMode") : t("navbar.darkMode")}
      >
        {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      </button>

      {/* Notifications */}
      <button
        onClick={() => isAdmin && navigate("/notifications")}
        className="relative h-9 w-9 rounded-xl bg-muted/30 hover:bg-muted/50 border border-border flex items-center justify-center text-muted-foreground hover:text-foreground transition-all"
        title={isAdmin ? t("navbar.notifications") : ""}
      >
        <Bell className="h-4 w-4" />
        {isAdmin && notifCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 h-4 min-w-[16px] rounded-full bg-destructive text-[8px] font-bold text-destructive-foreground flex items-center justify-center px-1 shadow-lg shadow-destructive/30">
            {notifCount > 9 ? "9+" : notifCount}
          </span>
        )}
      </button>

      {/* User Dropdown */}
      <div ref={userMenuRef} className="relative">
        <button
          onClick={() => setUserMenuOpen(!userMenuOpen)}
          className="flex items-center gap-2.5 h-9 pl-1 pr-3 rounded-xl bg-muted/30 hover:bg-muted/50 border border-border transition-all"
        >
          <Avatar className="h-7 w-7 rounded-lg">
            <AvatarImage src={avatarUrl} alt={user?.full_name || "User"} />
            <AvatarFallback className="bg-gradient-to-br from-primary to-primary/60 text-primary-foreground text-[10px] font-bold rounded-lg">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="hidden sm:block text-left">
            <p className="text-xs font-semibold text-foreground leading-tight">{user?.full_name || "User"}</p>
            <p className="text-[10px] text-muted-foreground leading-tight capitalize">{user?.role || ""}</p>
          </div>
          <ChevronDown className={`h-3.5 w-3.5 text-muted-foreground transition-transform ${userMenuOpen ? "rotate-180" : ""}`} />
        </button>
        <AnimatePresence>
          {userMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className="absolute right-0 top-full mt-1.5 z-50 bg-popover border border-border rounded-xl shadow-2xl p-1.5 min-w-[200px]"
            >
              <div className="px-3 py-2 border-b border-border mb-1">
                <p className="text-sm font-semibold text-foreground">{user?.full_name || "User"}</p>
                <p className="text-xs text-muted-foreground">{user?.phone_number || ""}</p>
              </div>
              <button
                onClick={() => { setUserMenuOpen(false); navigate("/profile") }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-all"
              >
                <User className="h-4 w-4" />
                {t("navbar.profile")}
              </button>
              <button
                onClick={() => { setUserMenuOpen(false); navigate("/settings") }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-all"
              >
                <Settings className="h-4 w-4" />
                {t("navbar.settings")}
              </button>
              <div className="border-t border-border mt-1 pt-1">
                <button
                  onClick={() => logoutMutation.mutate()}
                  disabled={logoutMutation.isPending}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-medium text-destructive hover:bg-destructive/10 transition-all"
                >
                  <LogOut className="h-4 w-4" />
                  {logoutMutation.isPending ? t("navbar.loggingOut") : t("navbar.logout")}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  )
}
