import { useTranslation } from "react-i18next"
import { useState } from "react"
import { motion } from "framer-motion"
import {
  Search,
  Plus,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  Edit,
  Trash2,
  Shield,
  Loader2,
} from "lucide-react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import { TooltipProvider } from "@/components/ui/tooltip"
import { Skeleton } from "@/components/ui/skeleton"
import {
  useUsers,
  useDeleteUser,
  useCreateUser,
  useUpdateUser,
  useChangeUserRole,
} from "@/hooks/useUsers"
import { useAuthStore } from "@/store/authStore"
import { USER_ROLES, ITEMS_PER_PAGE } from "@/utils/constants"
import type { User } from "@/types"

const createUserSchema = z.object({
  username: z.string().min(1, "Username is required"),
  phone_number: z.string().min(1, "Phone number is required"),
  first_name: z.string().optional().or(z.literal("")),
  last_name: z.string().optional().or(z.literal("")),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  role: z.string().optional(),
  address: z.string().optional().or(z.literal("")),
  bio: z.string().optional().or(z.literal("")),
  birth_date: z.string().optional().or(z.literal("")),
})

const editUserSchema = z.object({
  username: z.string().optional(),
  phone_number: z.string().optional(),
  is_active: z.boolean().optional(),
})

type CreateUserForm = z.infer<typeof createUserSchema>
type EditUserForm = z.infer<typeof editUserSchema>

export function UsersPage() {
  const { t } = useTranslation()
  const currentUser = useAuthStore((s) => s.user)
  const isAdmin = currentUser?.role === "admin"

  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [searchInput, setSearchInput] = useState("")
  const [roleFilter, setRoleFilter] = useState("")
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [showRoleDialog, setShowRoleDialog] = useState(false)
  const [newRole, setNewRole] = useState("")

  const { data, isLoading } = useUsers({ page, search, role: roleFilter })
  const deleteUser = useDeleteUser()
  const createUser = useCreateUser()
  const updateUser = useUpdateUser()
  const changeRole = useChangeUserRole()

  const createForm = useForm<CreateUserForm>({
    resolver: zodResolver(createUserSchema),
    defaultValues: { role: "student" },
  })

  const editForm = useForm<EditUserForm>({
    resolver: zodResolver(editUserSchema),
  })

  const handleSearch = () => {
    setSearch(searchInput)
    setPage(1)
  }

  const handleCreateUser = (data: CreateUserForm) => {
    createUser.mutate(data, {
      onSuccess: () => {
        setShowCreateDialog(false)
        createForm.reset()
      },
    })
  }

  const handleEditUser = (data: EditUserForm) => {
    if (!selectedUser) return
    updateUser.mutate(
      { id: selectedUser.id, data },
      {
        onSuccess: () => {
          setShowEditDialog(false)
          setSelectedUser(null)
        },
      }
    )
  }

  const handleDeleteUser = () => {
    if (!selectedUser) return
    deleteUser.mutate(selectedUser.id, {
      onSuccess: () => {
        setShowDeleteDialog(false)
        setSelectedUser(null)
      },
    })
  }

  const handleChangeRole = () => {
    if (!selectedUser || !newRole) return
    changeRole.mutate(
      { id: selectedUser.id, role: newRole },
      {
        onSuccess: () => {
          setShowRoleDialog(false)
          setSelectedUser(null)
          setNewRole("")
        },
      }
    )
  }

  const openEdit = (user: User) => {
    setSelectedUser(user)
    editForm.reset({
      username: user.username,
      phone_number: user.phone_number,
      is_active: user.is_active,
    })
    setShowEditDialog(true)
  }

  const openDelete = (user: User) => {
    setSelectedUser(user)
    setShowDeleteDialog(true)
  }

  const openRole = (user: User) => {
    setSelectedUser(user)
    setNewRole(user.role)
    setShowRoleDialog(true)
  }

  const totalPages = data ? Math.ceil(data.count / ITEMS_PER_PAGE) : 0

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{t("users.title")}</h1>
          <p className="text-muted-foreground">{t("users.subtitle")}</p>
        </div>
        {isAdmin && (
          <Button onClick={() => setShowCreateDialog(true)}>
            <Plus className="mr-2 h-4 w-4" />
            {t("users.addUser")}
          </Button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={t("users.searchPlaceholder")}
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            className="pl-9"
          />
        </div>
        <Select value={roleFilter} onValueChange={(v) => { setRoleFilter(v); setPage(1) }}>
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder={t("users.allRoles")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value=" ">{t("users.allRoles")}</SelectItem>
            {USER_ROLES.map((r) => (
              <SelectItem key={r.value} value={r.value}>
                {r.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left text-sm font-medium text-muted-foreground p-4">User</th>
                  <th className="text-left text-sm font-medium text-muted-foreground p-4 hidden md:table-cell">Phone</th>
                  <th className="text-left text-sm font-medium text-muted-foreground p-4">Role</th>
                  <th className="text-left text-sm font-medium text-muted-foreground p-4 hidden sm:table-cell">Status</th>
                  <th className="text-right text-sm font-medium text-muted-foreground p-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="border-b last:border-0">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <Skeleton className="h-9 w-9 rounded-full" />
                          <div className="space-y-1">
                            <Skeleton className="h-4 w-32" />
                            <Skeleton className="h-3 w-20" />
                          </div>
                        </div>
                      </td>
                      <td className="p-4 hidden md:table-cell"><Skeleton className="h-4 w-28" /></td>
                      <td className="p-4"><Skeleton className="h-5 w-16" /></td>
                      <td className="p-4 hidden sm:table-cell"><Skeleton className="h-5 w-16" /></td>
                      <td className="p-4 text-right"><Skeleton className="h-8 w-8 ml-auto" /></td>
                    </tr>
                  ))
                ) : data?.results?.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-muted-foreground">
                      No users found
                    </td>
                  </tr>
                ) : (
                  data?.results?.map((user) => (
                    <tr key={user.id} className="border-b last:border-0 hover:bg-muted/50 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-9 w-9">
                            <AvatarFallback className="text-xs bg-primary/10 text-primary">
                              {user.username?.slice(0, 2).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="text-sm font-medium">{user.username}</p>
                            <p className="text-xs text-muted-foreground">ID: {user.id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-sm hidden md:table-cell">{user.phone_number}</td>
                      <td className="p-4">
                        <Badge variant={user.role === "admin" ? "default" : "secondary"}>
                          {user.role_display || user.role}
                        </Badge>
                      </td>
                      <td className="p-4 hidden sm:table-cell">
                        <Badge variant={user.is_active ? "success" : "destructive"}>
                          {user.is_active ? "Active" : "Inactive"}
                        </Badge>
                      </td>
                      <td className="p-4 text-right">
                        <TooltipProvider>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => openEdit(user)}>
                                <Edit className="mr-2 h-4 w-4" />
                                Edit
                              </DropdownMenuItem>
                              {isAdmin && (
                                <>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem onClick={() => openRole(user)}>
                                    <Shield className="mr-2 h-4 w-4" />
                                    Change Role
                                  </DropdownMenuItem>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem
                                    onClick={() => openDelete(user)}
                                    className="text-destructive focus:text-destructive"
                                  >
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    Delete
                                  </DropdownMenuItem>
                                </>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TooltipProvider>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Page {page} of {totalPages} ({data?.count} total)
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Create Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create User</DialogTitle>
            <DialogDescription>Add a new user to the system</DialogDescription>
          </DialogHeader>
          <form onSubmit={createForm.handleSubmit(handleCreateUser)} className="space-y-4 max-h-[60vh] overflow-y-auto px-1">
            <Input
              label="Username *"
              error={createForm.formState.errors.username?.message}
              {...createForm.register("username")}
            />
            <Input
              label="Phone Number *"
              error={createForm.formState.errors.phone_number?.message}
              {...createForm.register("phone_number")}
            />
            <Input
              label="First Name"
              error={createForm.formState.errors.first_name?.message}
              {...createForm.register("first_name")}
            />
            <Input
              label="Last Name"
              error={createForm.formState.errors.last_name?.message}
              {...createForm.register("last_name")}
            />
            <Input
              label="Email"
              type="email"
              error={createForm.formState.errors.email?.message}
              {...createForm.register("email")}
            />
            <div className="space-y-2">
              <label className="text-sm font-medium">Role</label>
              <Select
                value={createForm.watch("role")}
                onValueChange={(v) => createForm.setValue("role", v)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {USER_ROLES.map((r) => (
                    <SelectItem key={r.value} value={r.value}>
                      {r.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Input
              label="Address"
              error={createForm.formState.errors.address?.message}
              {...createForm.register("address")}
            />
            <Input
              label="Bio"
              error={createForm.formState.errors.bio?.message}
              {...createForm.register("bio")}
            />
            <Input
              label="Birth Date (YYYY-MM-DD)"
              error={createForm.formState.errors.birth_date?.message}
              {...createForm.register("birth_date")}
            />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowCreateDialog(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={createUser.isPending}>
                {createUser.isPending ? (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Creating...</>
                ) : (
                  "Create"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit User</DialogTitle>
            <DialogDescription>Update user information</DialogDescription>
          </DialogHeader>
          <form onSubmit={editForm.handleSubmit(handleEditUser)} className="space-y-4">
            <Input
              label="Username"
              error={editForm.formState.errors.username?.message}
              {...editForm.register("username")}
            />
            <Input
              label="Phone Number"
              error={editForm.formState.errors.phone_number?.message}
              {...editForm.register("phone_number")}
            />
            <div className="flex items-center gap-2">
              <input type="checkbox" id="is_active" {...editForm.register("is_active")} className="rounded" />
              <label htmlFor="is_active" className="text-sm font-medium">Active</label>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowEditDialog(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={updateUser.isPending}>
                {updateUser.isPending ? (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Saving...</>
                ) : (
                  "Save"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Role Dialog */}
      <Dialog open={showRoleDialog} onOpenChange={setShowRoleDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change Role</DialogTitle>
            <DialogDescription>
              Change role for {selectedUser?.username}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">New Role</label>
              <Select value={newRole} onValueChange={setNewRole}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {USER_ROLES.map((r) => (
                    <SelectItem key={r.value} value={r.value}>
                      {r.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowRoleDialog(false)}>
                Cancel
              </Button>
              <Button onClick={handleChangeRole} disabled={changeRole.isPending}>
                {changeRole.isPending ? (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Changing...</>
                ) : (
                  "Change Role"
                )}
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete User</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete {selectedUser?.username}? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setShowDeleteDialog(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteUser}
              disabled={deleteUser.isPending}
            >
              {deleteUser.isPending ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Deleting...</>
              ) : (
                "Delete"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  )
}
