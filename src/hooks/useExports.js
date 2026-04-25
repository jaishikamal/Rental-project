import { useMutation } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { useFileDownload } from './useFileDownload'
import {
  exportTenants,
  exportPayments,
  exportMaintenance,
} from '@/api/exportsApi'

// ── Mutations ─────────────────────────────────────────────────────────────────
export function useExportTenants() {
  const { download } = useFileDownload()
  return useMutation({
    mutationFn: (params) => exportTenants(params).then((r) => r.data),
    onSuccess: (blob) => download(blob, 'tenants-export.xlsx'),
    onError: (err) => toast.error(err?.message ?? 'Export failed'),
  })
}

export function useExportPayments() {
  const { download } = useFileDownload()
  return useMutation({
    mutationFn: (params) => exportPayments(params).then((r) => r.data),
    onSuccess: (blob) => download(blob, 'payments-export.xlsx'),
    onError: (err) => toast.error(err?.message ?? 'Export failed'),
  })
}

export function useExportMaintenance() {
  const { download } = useFileDownload()
  return useMutation({
    mutationFn: (params) => exportMaintenance(params).then((r) => r.data),
    onSuccess: (blob) => download(blob, 'maintenance-export.xlsx'),
    onError: (err) => toast.error(err?.message ?? 'Export failed'),
  })
}
