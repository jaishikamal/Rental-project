import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import {
  getAvailableUnits,
  getPropertyUnits,
  createUnit,
  getUnit,
  updateUnit,
  deleteUnit,
  changeUnitStatus,
} from '@/api/unitsApi'
import { propertyKeys } from './useProperties'

// ── Query keys ────────────────────────────────────────────────────────────────
export const unitKeys = {
  all:       ()                   => ['units'],
  available: (p)                  => ['units', 'available', p],
  byProperty:(propertyId, p)      => ['properties', propertyId, 'units', p],
  detail:    (id)                 => ['units', id],
}

// ── Queries ───────────────────────────────────────────────────────────────────
export function useAvailableUnits(params) {
  return useQuery({
    queryKey: unitKeys.available(params),
    queryFn:  () => getAvailableUnits(params).then((r) => r.data),
  })
}

export function usePropertyUnits(propertyId, params) {
  return useQuery({
    queryKey: unitKeys.byProperty(propertyId, params),
    queryFn:  () => getPropertyUnits(propertyId, params).then((r) => r.data),
    enabled:  !!propertyId,
  })
}

export function useUnit(id) {
  return useQuery({
    queryKey: unitKeys.detail(id),
    queryFn:  () => getUnit(id).then((r) => r.data),
    enabled:  !!id,
  })
}

// ── Mutations ─────────────────────────────────────────────────────────────────
export function useCreateUnit() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ propertyId, data }) => createUnit(propertyId, data),
    onSuccess: (_, { propertyId }) => {
      qc.invalidateQueries({ queryKey: unitKeys.all() })
      qc.invalidateQueries({ queryKey: propertyKeys.detail(propertyId) })
      qc.invalidateQueries({ queryKey: ['properties', propertyId, 'units'] })
      toast.success('Unit created successfully')
    },
    onError: (err) => toast.error(err?.message ?? 'Failed to create unit'),
  })
}

export function useUpdateUnit() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }) => updateUnit(id, data),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: unitKeys.all() })
      qc.invalidateQueries({ queryKey: unitKeys.detail(id) })
      toast.success('Unit updated successfully')
    },
    onError: (err) => toast.error(err?.message ?? 'Failed to update unit'),
  })
}

export function useDeleteUnit() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id) => deleteUnit(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: unitKeys.all() })
      qc.invalidateQueries({ queryKey: ['properties'] })
      toast.success('Unit deleted successfully')
    },
    onError: (err) => toast.error(err?.message ?? 'Failed to delete unit'),
  })
}

export function useChangeUnitStatus() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }) => changeUnitStatus(id, data),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: unitKeys.detail(id) })
      qc.invalidateQueries({ queryKey: unitKeys.all() })
      toast.success('Unit status updated')
    },
    onError: (err) => toast.error(err?.message ?? 'Failed to change unit status'),
  })
}
