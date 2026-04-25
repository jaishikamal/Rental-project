import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import {
  getProperties,
  getMyProperties,
  getProperty,
  createProperty,
  updateProperty,
  deleteProperty,
  getPropertyStats,
  uploadPropertyImages,
} from '@/api/propertiesApi'

// ── Query keys ────────────────────────────────────────────────────────────────
export const propertyKeys = {
  all:        ()     => ['properties'],
  list:       (p)    => ['properties', 'list', p],
  mine:       (p)    => ['properties', 'my-properties', p],
  detail:     (id)   => ['properties', id],
  stats:      (id)   => ['properties', id, 'stats'],
}

// ── Queries ───────────────────────────────────────────────────────────────────
export function useProperties(params) {
  return useQuery({
    queryKey: propertyKeys.list(params),
    queryFn:  () => getProperties(params).then((r) => r.data),
  })
}

export function useMyProperties(params) {
  return useQuery({
    queryKey: propertyKeys.mine(params),
    queryFn:  () => getMyProperties(params).then((r) => r.data),
  })
}

export function useProperty(id) {
  return useQuery({
    queryKey: propertyKeys.detail(id),
    queryFn:  () => getProperty(id).then((r) => r.data),
    enabled:  !!id,
  })
}

export function usePropertyStats(id) {
  return useQuery({
    queryKey: propertyKeys.stats(id),
    queryFn:  () => getPropertyStats(id).then((r) => r.data),
    enabled:  !!id,
  })
}

// ── Mutations ─────────────────────────────────────────────────────────────────
export function useCreateProperty() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (formData) => createProperty(formData),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: propertyKeys.all() })
      toast.success('Property created successfully')
    },
    onError: (err) => toast.error(err?.message ?? 'Failed to create property'),
  })
}

export function useUpdateProperty() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, formData }) => updateProperty(id, formData),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: propertyKeys.all() })
      qc.invalidateQueries({ queryKey: propertyKeys.detail(id) })
      toast.success('Property updated successfully')
    },
    onError: (err) => toast.error(err?.message ?? 'Failed to update property'),
  })
}

export function useDeleteProperty() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id) => deleteProperty(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: propertyKeys.all() })
      toast.success('Property deleted successfully')
    },
    onError: (err) => toast.error(err?.message ?? 'Failed to delete property'),
  })
}

export function useUploadPropertyImages() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, formData }) => uploadPropertyImages(id, formData),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: propertyKeys.detail(id) })
      toast.success('Images uploaded successfully')
    },
    onError: (err) => toast.error(err?.message ?? 'Failed to upload images'),
  })
}

// Re-export for convenience (avoid rolldown import merging)
export { usePropertyUnits } from '@/hooks/useUnits'
