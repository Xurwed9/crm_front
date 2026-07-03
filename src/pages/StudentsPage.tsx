import { useState, useMemo } from "react"
import { useTranslation } from "react-i18next"
import { motion, AnimatePresence } from "framer-motion"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import {
  Search,
  Plus,
  Edit,
  Trash2,
  Eye,
  Loader2,
  Users,
  UserCheck,
  UserX,
  Mail,
  Phone,
  Calendar,
  MapPin,
  User,
  X,
  GraduationCap,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"
import { useStudents, useCreateStudent, useUpdateStudent, useDeleteStudent } from "@/hooks/useStudents"
import { ITEMS_PER_PAGE } from "@/utils/constants"
import type { Student, StudentCreate, StudentUpdate } from "@/types/user"

const studentSchema = z.object({
  username: z.string().min(1, "Username is required"),
  email: z.string().email("Invalid email"),
  phone_number: z.string().min(1, "Phone number is required"),
  first_name: z.string().min(1, "First name is required"),
  last_name: z.string().min(1, "Last name is required"),
  birth_date: z.string().optional().or(z.literal("")),
  address: z.string().optional().or(z.literal("")),
  status: z.string().optional(),
})

type StudentForm = z.infer<typeof studentSchema>

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { transition: { staggerChildren: 0.08 } },
}

const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] as const } },
}

const statCardVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.95 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { delay: i * 0.1, duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] as const },
  }),
}

const cardVariants = {
  hidden: { opacity: 0, y: 24, scale: 0.97 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] as const },
  },
  hover: { y: -4, transition: { duration: 0.2 } },
}

function getInitials(fn: string, ln: string) {
  return `${(fn || "")[0] || ""}${(ln || "")[0] || ""}`.toUpperCase() || "?"
}

function getAvatarGradient(status?: string) {
  const gradients = [
    "from-blue-500 to-purple-600",
    "from-emerald-500 to-teal-600",
    "from-orange-500 to-pink-600",
    "from-cyan-500 to-blue-600",
    "from-rose-500 to-red-600",
    "from-violet-500 to-indigo-600",
    "from-amber-500 to-yellow-600",
    "from-lime-500 to-green-600",
  ]
  const idx = (status?.length || 0) % gradients.length
  return gradients[idx]
}

function EmptyAvatar({ first_name, last_name, status }: { first_name: string; last_name: string; status?: string }) {
  const initials = getInitials(first_name, last_name)
  return (
    <div className={`flex h-full w-full items-center justify-center rounded-full bg-gradient-to-br ${getAvatarGradient(status)} text-white font-bold text-lg`}>
      {initials}
    </div>
  )
}

interface InfoRowProps {
  icon: React.ReactNode
  label: string
  value: string | null | undefined
}

function InfoRow({ icon, label, value }: InfoRowProps) {
  if (!value) return null
  return (
    <div className="flex items-center gap-2.5">
      <div className="shrink-0 w-8 h-8 rounded-lg bg-primary/5 flex items-center justify-center text-primary/60">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-[11px] uppercase tracking-wider text-muted-foreground/70">{label}</p>
        <p className="text-sm font-medium truncate">{value}</p>
      </div>
    </div>
  )
}

export function StudentsPage() {
  const { t } = useTranslation()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [searchInput, setSearchInput] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [selected, setSelected] = useState<Student | null>(null)
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [showDetailDialog, setShowDetailDialog] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)

  const { data, isLoading, isError } = useStudents({ page, search })
  const createStudent = useCreateStudent()
  const updateStudent = useUpdateStudent()
  const deleteStudent = useDeleteStudent()

  const students = useMemo(() => {
    if (!data?.results) return []
    return data.results.filter((s) => {
      const q = search.toLowerCase()
      const matchesSearch =
        !q ||
        s.first_name?.toLowerCase().includes(q) ||
        s.last_name?.toLowerCase().includes(q) ||
        `${s.first_name} ${s.last_name}`.toLowerCase().includes(q) ||
        s.username?.toLowerCase().includes(q) ||
        s.email?.toLowerCase().includes(q) ||
        s.phone_number?.includes(q)
      const matchesStatus = statusFilter === "all" || s.status === statusFilter
      return matchesSearch && matchesStatus
    })
  }, [data, search, statusFilter])

  const totalPages = data ? Math.ceil(data.count / ITEMS_PER_PAGE) : 0

  const handleSearch = () => {
    setSearch(searchInput)
    setPage(1)
  }

  const handleSearchKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSearch()
  }

  const stats = useMemo(() => {
    const all = data?.results || []
    return {
      total: data?.count ?? all.length,
      active: all.filter((s) => s.status === "active").length,
      inactive: all.filter((s) => s.status === "inactive").length,
    }
  }, [data])

  // Create form
  const createForm = useForm<StudentForm>({
    resolver: zodResolver(studentSchema),
    defaultValues: { status: "active" },
  })

  const handleCreate = (formData: StudentForm) => {
    const payload: StudentCreate = {
      ...formData,
      birth_date: formData.birth_date || undefined,
      address: formData.address || undefined,
    }
    createStudent.mutate(payload, {
      onSuccess: () => {
        setShowCreateDialog(false)
        createForm.reset()
      },
    })
  }

  // Edit
  const editForm = useForm<StudentForm>({
    resolver: zodResolver(studentSchema),
  })

  const openEdit = (student: Student) => {
    setSelected(student)
    editForm.reset({
      username: student.username || "",
      email: student.email || "",
      phone_number: student.phone_number || "",
      first_name: student.first_name,
      last_name: student.last_name,
      birth_date: student.birth_date || "",
      address: student.address || "",
      status: student.status || "active",
    })
    setShowEditDialog(true)
  }

  const handleEdit = (formData: StudentForm) => {
    if (!selected) return
    const payload: StudentUpdate = {
      ...formData,
      birth_date: formData.birth_date || undefined,
      address: formData.address || undefined,
    }
    updateStudent.mutate(
      { id: selected.id, data: payload },
      { onSuccess: () => { setShowEditDialog(false); setSelected(null) } },
    )
  }

  // Detail
  const openDetail = (student: Student) => {
    setSelected(student)
    setShowDetailDialog(true)
  }

  // Delete
  const openDelete = (student: Student) => {
    setSelected(student)
    setShowDeleteDialog(true)
  }

  const handleDelete = () => {
    if (!selected) return
    deleteStudent.mutate(selected.id, {
      onSuccess: () => { setShowDeleteDialog(false); setSelected(null) },
    })
  }

  const statusFilters = [
    { value: "all", label: t("students.all") },
    { value: "active", label: t("students.active") },
    { value: "inactive", label: t("students.inactive") },
  ]

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-8 pb-8"
    >
      {/* === Header === */}
      <motion.div variants={itemVariants} initial="hidden" animate="visible" className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <GraduationCap className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">{t("students.title")}</h1>
              <p className="text-sm text-muted-foreground">{t("students.subtitle")}</p>
            </div>
          </div>
        </div>
        <Button
          onClick={() => setShowCreateDialog(true)}
          className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg shadow-blue-500/20 transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/30"
          size="lg"
        >
          <Plus className="mr-2 h-4 w-4" />
          {t("students.addStudent")}
        </Button>
      </motion.div>

      {/* === Stats Cards === */}
      <motion.div
        initial="hidden"
        animate="visible"
        className="grid gap-4 sm:grid-cols-3"
      >
        {[
          { label: t("students.totalStudents"), value: stats.total, icon: Users, gradient: "from-blue-500 to-purple-600", shadow: "shadow-blue-500/10" },
          { label: t("students.activeStudents"), value: stats.active, icon: UserCheck, gradient: "from-emerald-500 to-teal-600", shadow: "shadow-emerald-500/10" },
          { label: t("students.inactiveStudents"), value: stats.inactive, icon: UserX, gradient: "from-orange-500 to-pink-600", shadow: "shadow-orange-500/10" },
        ].map((stat, i) => (
          <motion.div key={stat.label} custom={i} variants={statCardVariants}>
            <Card className="relative overflow-hidden border-0 bg-gradient-to-br from-card to-muted/30 shadow-lg hover:shadow-xl transition-all duration-300">
              <div className={`absolute inset-0 bg-gradient-to-br ${stat.gradient} opacity-[0.03]`} />
              <CardContent className="p-6 relative">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
                    <p className="text-3xl font-bold tracking-tight">
                      {isLoading ? (
                        <Skeleton className="h-8 w-12" />
                      ) : (
                        <motion.span
                          initial={{ opacity: 0, scale: 0.5 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ duration: 0.4, delay: 0.2 + i * 0.1 }}
                        >
                          {stat.value}
                        </motion.span>
                      )}
                    </p>
                  </div>
                  <div className={`h-12 w-12 rounded-xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center shadow-lg ${stat.shadow}`}>
                    <stat.icon className="h-6 w-6 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      {/* === Search & Filters === */}
      <motion.div variants={itemVariants} initial="hidden" animate="visible" className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
          <Input
            placeholder={t("students.searchPlaceholder")}
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={handleSearchKeyDown}
            className="pl-10 h-11 bg-card border-muted/50 focus-visible:ring-blue-500/30 transition-all duration-200"
          />
          {searchInput && (
            <button
              onClick={() => { setSearchInput(""); setSearch(""); setPage(1) }}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground/60 hover:text-foreground transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <div className="flex gap-2">
          {statusFilters.map((f) => (
            <button
              key={f.value}
              onClick={() => setStatusFilter(f.value)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                statusFilter === f.value
                  ? "bg-primary text-primary-foreground shadow-md"
                  : "bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </motion.div>

      {/* === Students Grid === */}
      <AnimatePresence mode="wait">
        {isLoading ? (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          >
            {Array.from({ length: 8 }).map((_, i) => (
              <Card key={i} className="overflow-hidden border-0 shadow-lg">
                <CardContent className="p-0">
                  <div className="p-5 space-y-4">
                    <div className="flex items-center gap-3">
                      <Skeleton className="h-12 w-12 rounded-full" />
                      <div className="space-y-2 flex-1">
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-3 w-1/2" />
                      </div>
                    </div>
                    <div className="space-y-2.5">
                      <Skeleton className="h-3 w-full" />
                      <Skeleton className="h-3 w-4/5" />
                      <Skeleton className="h-3 w-3/5" />
                    </div>
                  </div>
                  <div className="px-5 py-3 border-t bg-muted/20 flex justify-between">
                    <Skeleton className="h-8 w-16 rounded-lg" />
                    <div className="flex gap-1.5">
                      <Skeleton className="h-8 w-8 rounded-lg" />
                      <Skeleton className="h-8 w-8 rounded-lg" />
                      <Skeleton className="h-8 w-8 rounded-lg" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </motion.div>
        ) : isError ? (
          <motion.div key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-16">
            <div className="h-16 w-16 rounded-2xl bg-destructive/10 flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="h-8 w-8 text-destructive" />
            </div>
            <p className="text-lg font-medium text-destructive">{t("students.failedToLoad")}</p>
            <p className="text-sm text-muted-foreground mt-1">{t("students.checkConnection")}</p>
          </motion.div>
        ) : students.length === 0 ? (
          <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-16">
            <div className="h-20 w-20 rounded-3xl bg-gradient-to-br from-blue-500/10 to-purple-600/10 flex items-center justify-center mx-auto mb-5">
              <Users className="h-10 w-10 text-blue-500/50" />
            </div>
            <p className="text-xl font-semibold text-muted-foreground">
              {search || statusFilter !== "all" ? t("students.noMatch") : t("students.noStudents")}
            </p>
            <p className="text-sm text-muted-foreground/70 mt-1.5">
              {search || statusFilter !== "all"
                ? t("students.adjustSearch")
                : t("students.clickAddStudent")
              }
            </p>
          </motion.div>
        ) : (
          <motion.div
            key="grid"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          >
            {students.map((student: Student) => (
              <motion.div key={student.id} variants={cardVariants} whileHover="hover">
                <Card className="group overflow-hidden border-0 bg-card shadow-md hover:shadow-xl transition-all duration-300 h-full flex flex-col">
                  <CardContent className="p-0 flex flex-col h-full">
                    {/* Avatar + Name section */}
                    <div className="p-5 pb-4">
                      <div className="flex items-center gap-3.5 mb-3.5">
                        <div className="relative shrink-0">
                          <div className="h-14 w-14 rounded-full ring-2 ring-background shadow-lg overflow-hidden">
                            <Avatar className="h-full w-full">
                              <AvatarFallback className="bg-transparent">
                                <EmptyAvatar first_name={student.first_name} last_name={student.last_name} status={student.status} />
                              </AvatarFallback>
                            </Avatar>
                          </div>
                          <div className={`absolute -bottom-0.5 -right-0.5 h-4 w-4 rounded-full border-2 border-background ${
                            student.status === "active" ? "bg-emerald-500" : "bg-gray-400"
                          }`} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-[15px] leading-tight truncate">
                            {student.first_name} {student.last_name}
                          </p>
                          {student.username && (
                            <p className="text-xs text-muted-foreground/70 mt-0.5 truncate">@{student.username}</p>
                          )}
                        </div>
                      </div>

                      {/* Info rows */}
                      <div className="space-y-2.5">
                        {student.email && (
                          <InfoRow icon={<Mail className="h-3.5 w-3.5" />} label={t("students.email")} value={student.email} />
                        )}
                        {student.phone_number && (
                          <InfoRow icon={<Phone className="h-3.5 w-3.5" />} label={t("students.phone")} value={student.phone_number} />
                        )}
                        <InfoRow icon={<Calendar className="h-3.5 w-3.5" />} label={t("students.birthDate")} value={student.birth_date} />
                        <InfoRow icon={<MapPin className="h-3.5 w-3.5" />} label={t("students.address")} value={student.address} />
                      </div>
                    </div>

                    {/* Footer */}
                    <div className="mt-auto px-5 py-3 border-t bg-muted/10 flex items-center justify-between">
                      <Badge
                        variant={student.status === "active" ? "success" : "destructive"}
                        className="text-[11px] px-2.5 py-0.5 font-medium"
                      >
                        {student.status === "active" ? t("students.active") : t("students.inactive")}
                      </Badge>
                      <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                        <button
                          onClick={() => openDetail(student)}
                          className="h-8 w-8 rounded-lg hover:bg-primary/10 text-muted-foreground hover:text-primary transition-all flex items-center justify-center"
                          title={t("students.viewDetails")}
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => openEdit(student)}
                          className="h-8 w-8 rounded-lg hover:bg-blue-500/10 text-muted-foreground hover:text-blue-500 transition-all flex items-center justify-center"
                          title={t("students.edit")}
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => openDelete(student)}
                          className="h-8 w-8 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-all flex items-center justify-center"
                          title={t("students.delete")}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* === Pagination === */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            {t("students.pageInfo", { page, totalPages, count: data?.count })}
          </p>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page <= 1}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page >= totalPages}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* === Create Dialog === */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-center gap-3 mb-1">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
                <Plus className="h-5 w-5 text-white" />
              </div>
              <div>
                <DialogTitle className="text-xl">{t("students.addNewStudent")}</DialogTitle>
                <DialogDescription>{t("students.createStudentProfile")}</DialogDescription>
              </div>
            </div>
          </DialogHeader>
          <form onSubmit={createForm.handleSubmit(handleCreate)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Input label={t("students.firstName")} error={createForm.formState.errors.first_name?.message} {...createForm.register("first_name")} />
              <Input label={t("students.lastName")} error={createForm.formState.errors.last_name?.message} {...createForm.register("last_name")} />
            </div>
            <Input label={t("students.username")} error={createForm.formState.errors.username?.message} {...createForm.register("username")} />
            <Input label={t("students.email")} type="email" error={createForm.formState.errors.email?.message} {...createForm.register("email")} />
            <Input label={t("students.phoneNumber")} error={createForm.formState.errors.phone_number?.message} {...createForm.register("phone_number")} />
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">{t("students.birthDate")}</label>
                <input
                  type="date"
                  className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 transition-all"
                  {...createForm.register("birth_date")}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">{t("students.status")}</label>
                <select
                  className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 transition-all"
                  {...createForm.register("status")}
                >
                  <option value="active">{t("students.active")}</option>
                  <option value="inactive">{t("students.inactive")}</option>
                </select>
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">{t("students.address")}</label>
              <textarea
                className="flex w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 min-h-[70px] transition-all"
                placeholder={t("students.studentAddressPlaceholder")}
                {...createForm.register("address")}
              />
            </div>
            <DialogFooter className="gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setShowCreateDialog(false)}>{t("students.cancel")}</Button>
              <Button
                type="submit"
                disabled={createStudent.isPending}
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
              >
                  {createStudent.isPending ? (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" />{t("students.creating")}</>
                ) : (
                  t("students.createStudent")
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* === Edit Dialog === */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-center gap-3 mb-1">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
                <User className="h-5 w-5 text-white" />
              </div>
              <div>
                <DialogTitle className="text-xl">{t("students.editStudent")}</DialogTitle>
                <DialogDescription>{t("students.updateStudentInfo")}</DialogDescription>
              </div>
            </div>
          </DialogHeader>
          <form onSubmit={editForm.handleSubmit(handleEdit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Input label={t("students.firstName")} error={editForm.formState.errors.first_name?.message} {...editForm.register("first_name")} />
              <Input label={t("students.lastName")} error={editForm.formState.errors.last_name?.message} {...editForm.register("last_name")} />
            </div>
            <Input label={t("students.username")} error={editForm.formState.errors.username?.message} {...editForm.register("username")} />
            <Input label={t("students.email")} type="email" error={editForm.formState.errors.email?.message} {...editForm.register("email")} />
            <Input label={t("students.phoneNumber")} error={editForm.formState.errors.phone_number?.message} {...editForm.register("phone_number")} />
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">{t("students.birthDate")}</label>
                <input
                  type="date"
                  className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 transition-all"
                  {...editForm.register("birth_date")}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">{t("students.status")}</label>
                <select
                  className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 transition-all"
                  {...editForm.register("status")}
                >
                  <option value="active">{t("students.active")}</option>
                  <option value="inactive">{t("students.inactive")}</option>
                </select>
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">{t("students.address")}</label>
              <textarea
                className="flex w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 min-h-[70px] transition-all"
                placeholder={t("students.studentAddressPlaceholder")}
                {...editForm.register("address")}
              />
            </div>
            <DialogFooter className="gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setShowEditDialog(false)}>{t("students.cancel")}</Button>
              <Button
                type="submit"
                disabled={updateStudent.isPending}
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
              >
                  {updateStudent.isPending ? (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" />{t("students.saving")}</>
                ) : (
                  t("students.saveChanges")
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* === Detail Dialog === */}
      <Dialog open={showDetailDialog} onOpenChange={setShowDetailDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="sr-only">{t("students.studentDetails")}</DialogTitle>
          </DialogHeader>
          {selected && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              {/* Profile header */}
              <div className="flex flex-col items-center text-center pt-2">
                <div className="h-20 w-20 rounded-full ring-4 ring-background shadow-xl overflow-hidden mb-4">
                  <Avatar className="h-full w-full">
                    <AvatarFallback className="bg-transparent">
                      <EmptyAvatar first_name={selected.first_name} last_name={selected.last_name} status={selected.status} />
                    </AvatarFallback>
                  </Avatar>
                </div>
                <h2 className="text-xl font-bold">{selected.first_name} {selected.last_name}</h2>
                {selected.username && (
                  <p className="text-sm text-muted-foreground">@{selected.username}</p>
                )}
                <Badge
                  variant={selected.status === "active" ? "success" : "destructive"}
                  className="mt-2 px-3 py-0.5 text-xs font-medium"
                >
                  {selected.status === "active" ? t("students.active") : t("students.inactive")}
                </Badge>
              </div>

              {/* Info grid */}
              <div className="rounded-xl bg-muted/30 p-5 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-[11px] uppercase tracking-wider text-muted-foreground/70 flex items-center gap-1.5">
                      <Mail className="h-3 w-3" /> {t("students.email")}
                    </p>
                    <p className="text-sm font-medium">{selected.email || "—"}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[11px] uppercase tracking-wider text-muted-foreground/70 flex items-center gap-1.5">
                      <Phone className="h-3 w-3" /> {t("students.phone")}
                    </p>
                    <p className="text-sm font-medium">{selected.phone_number || "—"}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[11px] uppercase tracking-wider text-muted-foreground/70 flex items-center gap-1.5">
                      <Calendar className="h-3 w-3" /> {t("students.birthDate")}
                    </p>
                    <p className="text-sm font-medium">{selected.birth_date || "—"}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[11px] uppercase tracking-wider text-muted-foreground/70 flex items-center gap-1.5">
                      <MapPin className="h-3 w-3" /> {t("students.address")}
                    </p>
                    <p className="text-sm font-medium">{selected.address || "—"}</p>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => { setShowDetailDialog(false); openEdit(selected) }}
                >
                  <Edit className="mr-2 h-4 w-4" />
                  {t("students.edit")}
                </Button>
                <Button
                  variant="destructive"
                  className="flex-1"
                  onClick={() => { setShowDetailDialog(false); openDelete(selected) }}
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  {t("students.delete")}
                </Button>
              </div>
            </motion.div>
          )}
        </DialogContent>
      </Dialog>

      {/* === Delete Dialog === */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <div className="flex items-center gap-3 mb-1">
              <div className="h-12 w-12 rounded-2xl bg-destructive/10 flex items-center justify-center">
                <AlertTriangle className="h-6 w-6 text-destructive" />
              </div>
              <div>
                <DialogTitle className="text-lg">{t("students.deleteStudent")}</DialogTitle>
                <DialogDescription>
                  {t("students.confirmDelete")}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
          {selected && (
            <div className="flex items-center gap-3 bg-muted/30 rounded-xl p-3.5">
              <div className="h-10 w-10 rounded-full overflow-hidden shrink-0">
                <Avatar className="h-full w-full">
                  <AvatarFallback className="bg-transparent">
                    <EmptyAvatar first_name={selected.first_name} last_name={selected.last_name} status={selected.status} />
                  </AvatarFallback>
                </Avatar>
              </div>
              <div>
                <p className="font-medium text-sm">{selected.first_name} {selected.last_name}</p>
                <p className="text-xs text-muted-foreground">@{selected.username || "—"}</p>
              </div>
            </div>
          )}
          <p className="text-sm text-muted-foreground bg-destructive/5 rounded-xl p-3.5 border border-destructive/10">
            {t("students.deleteWarning")}
          </p>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>{t("students.cancel")}</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={deleteStudent.isPending}>
              {deleteStudent.isPending ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" />{t("students.deleting")}</>
              ) : (
                t("students.deleteStudent")
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  )
}
