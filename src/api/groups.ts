import axiosInstance from "./axios"
import type { Group, GroupDetail, GroupCreate, GroupUpdate, GroupsResponse } from "@/types/group"

export const getGroupsApi = async (params?: {
  page?: number
  search?: string
}): Promise<GroupsResponse> => {
  const res = await axiosInstance.get("/api/groups/", { params })
  return res.data
}

export const getGroupApi = async (id: number): Promise<GroupDetail> => {
  const res = await axiosInstance.get(`/api/groups/${id}/`)
  return res.data
}

export const createGroupApi = async (data: GroupCreate): Promise<Group> => {
  const res = await axiosInstance.post("/api/groups/create/", data)
  return res.data
}

export const updateGroupApi = async (id: number, data: GroupUpdate): Promise<Group> => {
  const res = await axiosInstance.patch(`/api/groups/${id}/update/`, data)
  return res.data
}

export const deleteGroupApi = async (id: number): Promise<void> => {
  await axiosInstance.delete(`/api/groups/${id}/delete/`)
}
