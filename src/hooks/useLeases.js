import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { useFileDownload } from './useFileDownload'
import {
  getLeases,
  getMyLease,
  getExpiringLeases,
  createLease,
  getLease,
  updateLease,
  terminateLease,
  renewLease,
  downloadLeaseDocument,
} from '@/api/leasesApi'

// ── Query keys ────────────────────────────────────────────────────────────────
export const leaseKeys = {
  all:      ()    => ['leases'],
  list:     (p)   => ['leases', 'list', p],
  mine:     ()    => ['leases', 'my-lease'],
  expiring: (p)   => ['leases', 'expiring', p],
  detail:   (id)  => ['leases', id],
}

// ── Queries ───────────────────────────────────────────────────────────────────
export function useLeases(params) {
  return useQuery({
    queryKey: leaseKeys.list(params),
    queryFn:  () => getLeases(params).then((r) => r.data),
  })
}

export function useMyLease() {
  return useQuery({
    queryKey: leaseKeys.mine(),
    queryFn:  () => getMyLease().then((r) => r.data),
  })
}

export function useExpiringLeases(params) {
  return useQuery({
    queryKey: leaseKeys.expiring(params),
    queryFn:  () => getExpiringLeases(params).then((r) => r.data),
  })
}

export function useLease(id) {
  return useQuery({
    queryKey: leaseKeys.detail(id),
    queryFn:  () => getLease(id).then((r) => r.data),
    enabled:  !!id,
  })
}

// ── Mutations ─────────────────────────────────────────────────────────────────
export function useCreateLease() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data) => createLease(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: leaseKeys.all() })
      toast.success('Lease created successfully')
    },
    onError: (err) => toast.error(err?.message ?? 'Failed to create lease'),
  })
}

export function useUpdateLease() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }) => updateLease(id, data),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: leaseKeys.all() })
      qc.invalidateQueries({ queryKey: leaseKeys.detail(id) })
      toast.success('Lease updated successfully')
    },
    onError: (err) => toast.error(err?.message ?? 'Failed to update lease'),
  })
}

export function useTerminateLease() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }) => terminateLease(id, data),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: leaseKeys.all() })
      qc.invalidateQueries({ queryKey: leaseKeys.detail(id) })
      toast.success('Lease terminated')
    },
    onError: (err) => toast.error(err?.message ?? 'Failed to terminate lease'),
  })
}

export function useRenewLease() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }) => renewLease(id, data),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: leaseKeys.all() })
      qc.invalidateQueries({ queryKey: leaseKeys.detail(id) })
      toast.success('Lease renewed successfully')
    },
    onError: (err) => toast.error(err?.message ?? 'Failed to renew lease'),
  })
}

export function useDownloadLeaseDocument() {
  const { download } = useFileDownload()
  return useMutation({
    mutationFn: (id) => downloadLeaseDocument(id).then((r) => r.data),
    onSuccess: (blob, id) => download(blob, `lease-document-${id}.pdf`),
    onError: (err) => toast.error(err?.message ?? 'Download failed'),
  })
}
