import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import {
  getTenants,
  createTenant,
  getTenant,
  updateTenant,
  deleteTenant,
  blacklistTenant,
  verifyTenant,
  getTenantLeaseHistory,
  getTenantPaymentHistory,
  getTenantDocuments,
} from '@/api/tenantsApi'

// ── Query keys ────────────────────────────────────────────────────────────────
export const tenantKeys = {
  all:            ()   => ['tenants'],
  list:           (p)  => ['tenants', 'list', p],
  detail:         (id) => ['tenants', id],
  leaseHistory:   (id) => ['tenants', id, 'leases'],
  paymentHistory: (id) => ['tenants', id, 'payments'],
  documents:      (id) => ['tenants', id, 'documents'],
}

// ── Queries ───────────────────────────────────────────────────────────────────
export function useTenants(params) {
  return useQuery({
    queryKey: tenantKeys.list(params),
    queryFn:  () => getTenants(params).then((r) => r.data),
  })
}

export function useTenant(id) {
  return useQuery({
    queryKey: tenantKeys.detail(id),
    queryFn:  () => getTenant(id).then((r) => r.data),
    enabled:  !!id,
  })
}

export function useTenantLeaseHistory(id) {
  return useQuery({
    queryKey: tenantKeys.leaseHistory(id),
    queryFn:  () => getTenantLeaseHistory(id).then((r) => r.data),
    enabled:  !!id,
  })
}

export function useTenantPaymentHistory(id) {
  return useQuery({
    queryKey: tenantKeys.paymentHistory(id),
    queryFn:  () => getTenantPaymentHistory(id).then((r) => r.data),
    enabled:  !!id,
  })
}

export function useTenantDocuments(id) {
  return useQuery({
    queryKey: tenantKeys.documents(id),
    queryFn:  () => getTenantDocuments(id).then((r) => r.data),
    enabled:  !!id,
  })
}

// ── Mutations ─────────────────────────────────────────────────────────────────
export function useCreateTenant() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (formData) => createTenant(formData),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: tenantKeys.all() })
      toast.success('Tenant created successfully')
    },
    onError: (err) => toast.error(err?.message ?? 'Failed to create tenant'),
  })
}

export function useUpdateTenant() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, formData }) => updateTenant(id, formData),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: tenantKeys.all() })
      qc.invalidateQueries({ queryKey: tenantKeys.detail(id) })
      toast.success('Tenant updated successfully')
    },
    onError: (err) => toast.error(err?.message ?? 'Failed to update tenant'),
  })
}

export function useDeleteTenant() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id) => deleteTenant(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: tenantKeys.all() })
      toast.success('Tenant deleted successfully')
    },
    onError: (err) => toast.error(err?.message ?? 'Failed to delete tenant'),
  })
}

export function useBlacklistTenant() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }) => blacklistTenant(id, data),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: tenantKeys.detail(id) })
      qc.invalidateQueries({ queryKey: tenantKeys.all() })
      toast.success('Tenant has been blacklisted')
    },
    onError: (err) => toast.error(err?.message ?? 'Failed to blacklist tenant'),
  })
}

export function useVerifyTenant() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id) => verifyTenant(id),
    onSuccess: (_, id) => {
      qc.invalidateQueries({ queryKey: tenantKeys.detail(id) })
      qc.invalidateQueries({ queryKey: tenantKeys.all() })
      toast.success('Tenant verified successfully')
    },
    onError: (err) => toast.error(err?.message ?? 'Failed to verify tenant'),
  })
}
