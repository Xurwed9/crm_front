import { lazy, Suspense } from "react"
import { createBrowserRouter, Navigate } from "react-router-dom"
import { AuthLayout } from "@/layouts/AuthLayout"
import { DashboardLayout } from "@/layouts/DashboardLayout"
import { ProtectedRoute } from "@/components/auth/ProtectedRoute"
import { Loader2 } from "lucide-react"

const LoginPage = lazy(() => import("@/pages/LoginPage").then((m) => ({ default: m.LoginPage })))
const DashboardPage = lazy(() => import("@/pages/DashboardPage").then((m) => ({ default: m.DashboardPage })))
const CoursesPage = lazy(() => import("@/pages/CoursesPage").then((m) => ({ default: m.CoursesPage })))
const GroupsPage = lazy(() => import("@/pages/GroupsPage").then((m) => ({ default: m.GroupsPage })))
const StudentsPage = lazy(() => import("@/pages/StudentsPage").then((m) => ({ default: m.StudentsPage })))
const ProfilePage = lazy(() => import("@/pages/ProfilePage").then((m) => ({ default: m.ProfilePage })))
const UsersPage = lazy(() => import("@/pages/UsersPage").then((m) => ({ default: m.UsersPage })))
const GradesPage = lazy(() => import("@/pages/GradesPage").then((m) => ({ default: m.GradesPage })))
const HomeworkPage = lazy(() => import("@/pages/HomeworkPage").then((m) => ({ default: m.HomeworkPage })))
const HomeworkDetailPage = lazy(() => import("@/pages/HomeworkDetailPage").then((m) => ({ default: m.HomeworkDetailPage })))
const ExamsPage = lazy(() => import("@/pages/ExamsPage").then((m) => ({ default: m.ExamsPage })))
const ExamDetailPage = lazy(() => import("@/pages/ExamDetailPage").then((m) => ({ default: m.ExamDetailPage })))
const SettingsPage = lazy(() => import("@/pages/SettingsPage").then((m) => ({ default: m.SettingsPage })))
const TimetablePage = lazy(() => import("@/pages/TimetablePage").then((m) => ({ default: m.TimetablePage })))
const JournalPage = lazy(() => import("@/pages/JournalPage").then((m) => ({ default: m.JournalPage })))
const FinanceDashboard = lazy(() => import("@/pages/FinanceDashboard").then((m) => ({ default: m.FinanceDashboard })))
const DebtsPage = lazy(() => import("@/pages/DebtsPage").then((m) => ({ default: m.DebtsPage })))
const PaymentsPage = lazy(() => import("@/pages/PaymentsPage").then((m) => ({ default: m.PaymentsPage })))
const PaymentDetailPage = lazy(() => import("@/pages/PaymentDetailPage").then((m) => ({ default: m.PaymentDetailPage })))
const PaymentFormPage = lazy(() => import("@/pages/PaymentFormPage").then((m) => ({ default: m.PaymentFormPage })))
const ReportsDashboard = lazy(() => import("@/pages/ReportsDashboard").then((m) => ({ default: m.ReportsDashboard })))
const AttendanceReport = lazy(() => import("@/pages/AttendanceReport").then((m) => ({ default: m.AttendanceReport })))
const MonthlyReport = lazy(() => import("@/pages/MonthlyReport").then((m) => ({ default: m.MonthlyReport })))
const PaymentsReport = lazy(() => import("@/pages/PaymentsReport").then((m) => ({ default: m.PaymentsReport })))
const StudentsReport = lazy(() => import("@/pages/StudentsReport").then((m) => ({ default: m.StudentsReport })))
const TeachersPage = lazy(() => import("@/pages/TeachersPage").then((m) => ({ default: m.TeachersPage })))
const TeachersReport = lazy(() => import("@/pages/TeachersReport").then((m) => ({ default: m.TeachersReport })))
const NotificationsDashboard = lazy(() => import("@/pages/NotificationsDashboard").then((m) => ({ default: m.NotificationsDashboard })))
const NotificationLogs = lazy(() => import("@/pages/NotificationLogs").then((m) => ({ default: m.NotificationLogs })))
const NotificationDetail = lazy(() => import("@/pages/NotificationDetail").then((m) => ({ default: m.NotificationDetail })))
const ComposeNotification = lazy(() => import("@/pages/ComposeNotification").then((m) => ({ default: m.ComposeNotification })))
const NotificationSettings = lazy(() => import("@/pages/NotificationSettings").then((m) => ({ default: m.NotificationSettings })))
const NotFoundPage = lazy(() => import("@/pages/NotFoundPage").then((m) => ({ default: m.NotFoundPage })))

function PageLoader() {
  return (
    <div className="flex h-[60vh] items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">Loading...</p>
      </div>
    </div>
  )
}

function SuspenseWrapper({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<PageLoader />}>{children}</Suspense>
}

export const router = createBrowserRouter([
  {
    path: "/login",
    element: <AuthLayout />,
    children: [
      {
        index: true,
        element: (
          <SuspenseWrapper>
            <LoginPage />
          </SuspenseWrapper>
        ),
      },
    ],
  },
  {
    path: "/",
    element: (
      <ProtectedRoute>
        <DashboardLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <Navigate to="/dashboard" replace />,
      },
      {
        path: "dashboard",
        element: (
          <SuspenseWrapper>
            <DashboardPage />
          </SuspenseWrapper>
        ),
      },
      {
        path: "courses",
        element: (
          <ProtectedRoute requiredRole="admin">
            <SuspenseWrapper>
              <CoursesPage />
            </SuspenseWrapper>
          </ProtectedRoute>
        ),
      },
      {
        path: "students",
        element: (
          <ProtectedRoute requiredRole="admin">
            <SuspenseWrapper>
              <StudentsPage />
            </SuspenseWrapper>
          </ProtectedRoute>
        ),
      },
      {
        path: "teachers",
        element: (
          <ProtectedRoute requiredRole="admin">
            <SuspenseWrapper>
              <TeachersPage />
            </SuspenseWrapper>
          </ProtectedRoute>
        ),
      },
      {
        path: "groups",
        element: (
          <SuspenseWrapper>
            <GroupsPage />
          </SuspenseWrapper>
        ),
      },
      {
        path: "timetable",
        element: (
          <SuspenseWrapper>
            <TimetablePage />
          </SuspenseWrapper>
        ),
      },
      {
        path: "homework",
        element: (
          <SuspenseWrapper>
            <HomeworkPage />
          </SuspenseWrapper>
        ),
      },
      {
        path: "homework/:id",
        element: (
          <SuspenseWrapper>
            <HomeworkDetailPage />
          </SuspenseWrapper>
        ),
      },
      {
        path: "exams",
        element: (
          <SuspenseWrapper>
            <ExamsPage />
          </SuspenseWrapper>
        ),
      },
      {
        path: "exams/:id",
        element: (
          <SuspenseWrapper>
            <ExamDetailPage />
          </SuspenseWrapper>
        ),
      },
      {
        path: "grades",
        element: (
          <SuspenseWrapper>
            <GradesPage />
          </SuspenseWrapper>
        ),
      },
      {
        path: "profile",
        element: (
          <SuspenseWrapper>
            <ProfilePage />
          </SuspenseWrapper>
        ),
      },
      {
        path: "users",
        element: (
          <ProtectedRoute requiredRole="admin">
            <SuspenseWrapper>
              <UsersPage />
            </SuspenseWrapper>
          </ProtectedRoute>
        ),
      },
      {
        path: "settings",
        element: (
          <ProtectedRoute requiredRole="admin">
            <SuspenseWrapper>
              <SettingsPage />
            </SuspenseWrapper>
          </ProtectedRoute>
        ),
      },
      {
        path: "journal",
        element: (
          <SuspenseWrapper>
            <JournalPage />
          </SuspenseWrapper>
        ),
      },
      {
        path: "finance",
        element: (
          <ProtectedRoute requiredRole="admin">
            <SuspenseWrapper>
              <FinanceDashboard />
            </SuspenseWrapper>
          </ProtectedRoute>
        ),
      },
      {
        path: "finance/debts",
        element: (
          <ProtectedRoute requiredRole="admin">
            <SuspenseWrapper>
              <DebtsPage />
            </SuspenseWrapper>
          </ProtectedRoute>
        ),
      },
      {
        path: "finance/payments",
        element: (
          <ProtectedRoute requiredRole="admin">
            <SuspenseWrapper>
              <PaymentsPage />
            </SuspenseWrapper>
          </ProtectedRoute>
        ),
      },
      {
        path: "finance/payments/new",
        element: (
          <ProtectedRoute requiredRole="admin">
            <SuspenseWrapper>
              <PaymentFormPage />
            </SuspenseWrapper>
          </ProtectedRoute>
        ),
      },
      {
        path: "finance/payments/:id",
        element: (
          <ProtectedRoute requiredRole="admin">
            <SuspenseWrapper>
              <PaymentDetailPage />
            </SuspenseWrapper>
          </ProtectedRoute>
        ),
      },
      {
        path: "finance/payments/:id/edit",
        element: (
          <ProtectedRoute requiredRole="admin">
            <SuspenseWrapper>
              <PaymentFormPage />
            </SuspenseWrapper>
          </ProtectedRoute>
        ),
      },
      {
        path: "reports",
        element: (
          <ProtectedRoute requiredRole="admin">
            <SuspenseWrapper>
              <ReportsDashboard />
            </SuspenseWrapper>
          </ProtectedRoute>
        ),
      },
      {
        path: "reports/attendance",
        element: (
          <ProtectedRoute requiredRole="admin">
            <SuspenseWrapper>
              <AttendanceReport />
            </SuspenseWrapper>
          </ProtectedRoute>
        ),
      },
      {
        path: "reports/monthly",
        element: (
          <ProtectedRoute requiredRole="admin">
            <SuspenseWrapper>
              <MonthlyReport />
            </SuspenseWrapper>
          </ProtectedRoute>
        ),
      },
      {
        path: "reports/payments",
        element: (
          <ProtectedRoute requiredRole="admin">
            <SuspenseWrapper>
              <PaymentsReport />
            </SuspenseWrapper>
          </ProtectedRoute>
        ),
      },
      {
        path: "reports/students",
        element: (
          <ProtectedRoute requiredRole="admin">
            <SuspenseWrapper>
              <StudentsReport />
            </SuspenseWrapper>
          </ProtectedRoute>
        ),
      },
      {
        path: "reports/teachers",
        element: (
          <ProtectedRoute requiredRole="admin">
            <SuspenseWrapper>
              <TeachersReport />
            </SuspenseWrapper>
          </ProtectedRoute>
        ),
      },
      {
        path: "notifications",
        element: (
          <ProtectedRoute requiredRole="admin">
            <SuspenseWrapper>
              <NotificationsDashboard />
            </SuspenseWrapper>
          </ProtectedRoute>
        ),
      },
      {
        path: "notifications/logs",
        element: (
          <ProtectedRoute requiredRole="admin">
            <SuspenseWrapper>
              <NotificationLogs />
            </SuspenseWrapper>
          </ProtectedRoute>
        ),
      },
      {
        path: "notifications/logs/:id",
        element: (
          <ProtectedRoute requiredRole="admin">
            <SuspenseWrapper>
              <NotificationDetail />
            </SuspenseWrapper>
          </ProtectedRoute>
        ),
      },
      {
        path: "notifications/compose",
        element: (
          <ProtectedRoute requiredRole="admin">
            <SuspenseWrapper>
              <ComposeNotification />
            </SuspenseWrapper>
          </ProtectedRoute>
        ),
      },
      {
        path: "notifications/settings",
        element: (
          <ProtectedRoute requiredRole="admin">
            <SuspenseWrapper>
              <NotificationSettings />
            </SuspenseWrapper>
          </ProtectedRoute>
        ),
      },
    ],
  },
  {
    path: "*",
    element: (
      <SuspenseWrapper>
        <NotFoundPage />
      </SuspenseWrapper>
    ),
  },
])
