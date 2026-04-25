import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { useFileDownload } from './useFileDownload'
import {
  getTenantPortalDashboard,
  getTenantPortalLease,
  getTenantPortalPayments,
  getTenantPortalMaintenance,
  submitTenantPortalMaintenance,
  downloadTenantPortalLeaseDocument,
  getTenantPortalDocuments,
  uploadTenantPortalDocument,
  getTenantPortalNotifications,
  updateTenantContactInfo,
} from '@/api/tenantPortalApi'

// ── Query keys ────────────────────────────────────────────────────────────────
export const tenantPortalKeys = {
  dashboard:     ()  => ['tenant-portal', 'dashboard'],
  lease:         ()  => ['tenant-portal', 'lease'],
  payments:      (p) => ['tenant-portal', 'payments', p],
  maintenance:   (p) => ['tenant-portal', 'maintenance', p],
  documents:     ()  => ['tenant-portal', 'documents'],
  notifications: ()  => ['tenant-portal', 'notifications'],
}

// ── Queries ───────────────────────────────────────────────────────────────────
export function useTenantPortalDashboard() {
  return useQuery({
    queryKey: tenantPortalKeys.dashboard(),
    queryFn:  () => getTenantPortalDashboard().then((r) => r.data),
    staleTime: 2 * 60 * 1000,
  })
}

export function useTenantPortalLease() {
  return useQuery({
    queryKey: tenantPortalKeys.lease(),
    queryFn:  () => getTenantPortalLease().then((r) => r.data),
  })
}

export function useTenantPortalPayments(params) {
  return useQuery({
    queryKey: tenantPortalKeys.payments(params),
    queryFn:  () => getTenantPortalPayments(params).then((r) => r.data),
  })
}

export function useTenantPortalMaintenance(params) {
  return useQuery({
    queryKey: tenantPortalKeys.maintenance(params),
    queryFn:  () => getTenantPortalMaintenance(params).then((r) => r.data),
  })
}

export function useTenantPortalDocuments() {
  return useQuery({
    queryKey: tenantPortalKeys.documents(),
    queryFn:  () => getTenantPortalDocuments().then((r) => r.data),
  })
}

export function useTenantPortalNotifications() {
  return useQuery({
    queryKey: tenantPortalKeys.notifications(),
    queryFn:  () => getTenantPortalNotifications().then((r) => r.data),
  })
}

// ── Mutations ─────────────────────────────────────────────────────────────────
export function useSubmitMaintenanceRequest() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (formData) => submitTenantPortalMaintenance(formData),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['tenant-portal', 'maintenance'] })
      toast.success('Maintenance request submitted')
    },
    onError: (err) => toast.error(err?.message ?? 'Failed to submit request'),
  })
}

export function useUploadTenantDocument() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (formData) => uploadTenantPortalDocument(formData),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: tenantPortalKeys.documents() })
      toast.success('Document uploaded')
    },
    onError: (err) => toast.error(err?.message ?? 'Failed to upload document'),
  })
}

export function useUpdateContactInfo() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data) => updateTenantContactInfo(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: tenantPortalKeys.dashboard() })
      toast.success('Contact info updated')
    },
    onError: (err) => toast.error(err?.message ?? 'Failed to update contact info'),
  })
}

export function useDownloadTenantPortalLease() {
  const { download } = useFileDownload()
  return useMutation({
    mutationFn: () => downloadTenantPortalLeaseDocument().then((r) => r.data),
    onSuccess: (blob) => download(blob, 'my-lease-document.pdf'),
    onError: (err) => toast.error(err?.message ?? 'Download failed'),
  })
}
