import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import {
  getMaintenanceRequests,
  getMyMaintenanceRequests,
  getPendingRequests,
  createMaintenanceRequest,
  getMaintenanceRequest,
  updateMaintenanceRequest,
  deleteMaintenanceRequest,
  assignMaintenanceRequest,
  updateMaintenanceStatus,
  completeMaintenanceRequest,
  uploadMaintenanceImages,
} from '@/api/maintenanceApi'

// ── Query keys ────────────────────────────────────────────────────────────────
export const maintenanceKeys = {
  all:      ()    => ['maintenance'],
  list:     (p)   => ['maintenance', 'list', p],
  mine:     (p)   => ['maintenance', 'my-requests', p],
  pending:  ()    => ['maintenance', 'pending'],
  detail:   (id)  => ['maintenance', id],
}

// ── Queries ───────────────────────────────────────────────────────────────────
export function useMaintenanceRequests(params) {
  return useQuery({
    queryKey: maintenanceKeys.list(params),
    queryFn:  () => getMaintenanceRequests(params).then((r) => r.data),
  })
}

export function useMyMaintenanceRequests(params) {
  return useQuery({
    queryKey: maintenanceKeys.mine(params),
    queryFn:  () => getMyMaintenanceRequests(params).then((r) => r.data),
  })
}

export function usePendingRequests() {
  return useQuery({
    queryKey: maintenanceKeys.pending(),
    queryFn:  () => getPendingRequests().then((r) => r.data),
  })
}

export function useMaintenanceRequest(id) {
  return useQuery({
    queryKey: maintenanceKeys.detail(id),
    queryFn:  () => getMaintenanceRequest(id).then((r) => r.data),
    enabled:  !!id,
  })
}

// ── Mutations ─────────────────────────────────────────────────────────────────
export function useCreateMaintenanceRequest() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (formData) => createMaintenanceRequest(formData),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: maintenanceKeys.all() })
      toast.success('Maintenance request submitted')
    },
    onError: (err) => toast.error(err?.message ?? 'Failed to submit request'),
  })
}

export function useUpdateMaintenanceRequest() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }) => updateMaintenanceRequest(id, data),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: maintenanceKeys.all() })
      qc.invalidateQueries({ queryKey: maintenanceKeys.detail(id) })
      toast.success('Request updated successfully')
    },
    onError: (err) => toast.error(err?.message ?? 'Failed to update request'),
  })
}

export function useDeleteMaintenanceRequest() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id) => deleteMaintenanceRequest(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: maintenanceKeys.all() })
      toast.success('Maintenance request deleted')
    },
    onError: (err) => toast.error(err?.message ?? 'Failed to delete request'),
  })
}

export function useAssignMaintenance() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }) => assignMaintenanceRequest(id, data),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: maintenanceKeys.detail(id) })
      qc.invalidateQueries({ queryKey: maintenanceKeys.pending() })
      toast.success('Request assigned successfully')
    },
    onError: (err) => toast.error(err?.message ?? 'Failed to assign request'),
  })
}

export function useUpdateMaintenanceStatus() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }) => updateMaintenanceStatus(id, data),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: maintenanceKeys.detail(id) })
      qc.invalidateQueries({ queryKey: maintenanceKeys.all() })
      toast.success('Status updated')
    },
    onError: (err) => toast.error(err?.message ?? 'Failed to update status'),
  })
}

export function useCompleteMaintenance() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }) => completeMaintenanceRequest(id, data),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: maintenanceKeys.detail(id) })
      qc.invalidateQueries({ queryKey: maintenanceKeys.all() })
      toast.success('Request marked as complete')
    },
    onError: (err) => toast.error(err?.message ?? 'Failed to complete request'),
  })
}

export function useUploadMaintenanceImages() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, formData }) => uploadMaintenanceImages(id, formData),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: maintenanceKeys.detail(id) })
      toast.success('Images uploaded')
    },
    onError: (err) => toast.error(err?.message ?? 'Failed to upload images'),
  })
}
