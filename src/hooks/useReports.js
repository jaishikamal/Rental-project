import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import {
  getOccupancyReport,
  getRevenueReport,
  getMaintenanceReport,
  getTenantReport,
  getPaymentCollectionReport,
  exportReport,
} from '@/api/reportsApi'

// ── Query keys ────────────────────────────────────────────────────────────────
export const reportKeys = {
  occupancy:   (p) => ['reports', 'occupancy', p],
  revenue:     (p) => ['reports', 'revenue', p],
  maintenance: (p) => ['reports', 'maintenance', p],
  tenant:      (p) => ['reports', 'tenant', p],
  collection:  (p) => ['reports', 'collection', p],
}

// ── Queries ───────────────────────────────────────────────────────────────────
export function useOccupancyReport(params) {
  return useQuery({
    queryKey: reportKeys.occupancy(params),
    queryFn:  () => getOccupancyReport(params).then((r) => r.data),
  })
}

export function useRevenueReport(params) {
  return useQuery({
    queryKey: reportKeys.revenue(params),
    queryFn:  () => getRevenueReport(params).then((r) => r.data),
  })
}

export function useMaintenanceReport(params) {
  return useQuery({
    queryKey: reportKeys.maintenance(params),
    queryFn:  () => getMaintenanceReport(params).then((r) => r.data),
  })
}

export function useTenantReport(params) {
  return useQuery({
    queryKey: reportKeys.tenant(params),
    queryFn:  () => getTenantReport(params).then((r) => r.data),
  })
}

export function usePaymentCollectionReport(params) {
  return useQuery({
    queryKey: reportKeys.collection(params),
    queryFn:  () => getPaymentCollectionReport(params).then((r) => r.data),
  })
}

// ── Mutations ─────────────────────────────────────────────────────────────────
export function useExportReport() {
  return useMutation({
    mutationFn: (data) => exportReport(data),
    onSuccess: () => toast.success('Export queued — you will receive a download link shortly'),
    onError: (err) => toast.error(err?.message ?? 'Export failed'),
  })
}
