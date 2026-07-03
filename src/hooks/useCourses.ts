import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import toast from "react-hot-toast"
import { useTranslation } from "react-i18next"
import {
  getCoursesApi,
  getCourseApi,
  createCourseApi,
  updateCourseApi,
  deleteCourseApi,
} from "@/api/courses"
import type { CourseCreate, CourseUpdate } from "@/types/course"

export function useCourses(params?: { page?: number; search?: string }) {
  return useQuery({
    queryKey: ["courses", params],
    queryFn: () => getCoursesApi(params),
  })
}

export function useCourse(id: number) {
  return useQuery({
    queryKey: ["course", id],
    queryFn: () => getCourseApi(id),
    enabled: !!id,
  })
}

export function useCreateCourse() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: CourseCreate) => createCourseApi(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["courses"] })
      toast.success(t("toasts.courseCreated"))
    },
    onError: (err: any) => {
      const data = err?.response?.data
      let msg = t("toasts.failedToCreateCourse")
      if (typeof data === "string") msg = data
      else if (data?.detail) msg = data.detail
      else if (typeof data === "object") {
        const firstKey = Object.keys(data)[0]
        const firstVal = data[firstKey]
        msg = Array.isArray(firstVal) ? firstVal[0] : String(firstVal)
      }
      toast.error(msg)
    },
  })
}

export function useUpdateCourse() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: CourseUpdate }) => updateCourseApi(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["courses"] })
      toast.success(t("toasts.courseUpdated"))
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.detail || t("toasts.failedToUpdateCourse")
      toast.error(msg)
    },
  })
}

export function useDeleteCourse() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => deleteCourseApi(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["courses"] })
      toast.success(t("toasts.courseDeleted"))
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.detail || t("toasts.failedToDeleteCourse")
      toast.error(msg)
    },
  })
}
