import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import toast from "react-hot-toast"
import { useTranslation } from "react-i18next"
import {
  getJournalApi,
  getJournalListApi,
  getJournalCommentsApi,
  createJournalCommentApi,
  updateJournalCommentApi,
  deleteJournalCommentApi,
} from "@/api/journal"
import type { JournalCommentCreate } from "@/types/journal"

export function useJournal(id: number) {
  return useQuery({
    queryKey: ["journal", id],
    queryFn: () => getJournalApi(id),
    enabled: !!id,
  })
}

export function useJournalList(params: {
  group_id: number
  date_from?: string
  date_to?: string
}) {
  return useQuery({
    queryKey: ["journalList", params],
    queryFn: () => getJournalListApi(params),
    enabled: !!params.group_id,
  })
}

export function useJournalComments(journalId: number) {
  return useQuery({
    queryKey: ["journalComments", journalId],
    queryFn: () => getJournalCommentsApi(journalId),
    enabled: !!journalId,
  })
}

export function useCreateJournalComment(journalId: number) {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: JournalCommentCreate) => createJournalCommentApi(journalId, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["journalComments", journalId] })
      toast.success(t("toasts.commentAdded"))
    },
    onError: (err: any) => {
      const data = err?.response?.data
      let msg = t("toasts.failedToAddComment")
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

export function useUpdateJournalComment(journalId: number) {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ commentId, data }: { commentId: number; data: JournalCommentCreate }) =>
      updateJournalCommentApi(journalId, commentId, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["journalComments", journalId] })
      toast.success(t("toasts.commentUpdated"))
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.detail || t("toasts.failedToUpdateComment")
      toast.error(msg)
    },
  })
}

export function useDeleteJournalComment(journalId: number) {
  const { t } = useTranslation()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (commentId: number) => deleteJournalCommentApi(journalId, commentId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["journalComments", journalId] })
      toast.success(t("toasts.commentDeleted"))
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.detail || t("toasts.failedToDeleteComment")
      toast.error(msg)
    },
  })
}
