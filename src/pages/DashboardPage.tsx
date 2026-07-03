import { useAuthStore } from "@/store/authStore"
import { StudentDashboard } from "./StudentDashboard"
import { TeacherDashboard } from "./TeacherDashboard"
import { AdminDashboard } from "./AdminDashboard"

export function DashboardPage() {
  const role = useAuthStore((s) => s.user?.role)

  if (role === "student") return <StudentDashboard />
  if (role === "teacher") return <TeacherDashboard />
  return <AdminDashboard />
}