import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  getRoles,
  getRole,
  createRole,
  updateRole,
  deleteRole,
  getAllPermissions,
} from '@/api/rolesApi'

export const useRoles = () =>
  useQuery({ queryKey: ['roles', 'list'], queryFn: () => getRoles().then((r) => r.data) })

export const useRole = (id) =>
  useQuery({
    queryKey: ['roles', id],
    queryFn: () => getRole(id).then((r) => r.data),
    enabled: !!id && id !== 'create',
  })

export const useAllPermissions = () =>
  useQuery({ queryKey: ['permissions', 'all'], queryFn: () => getAllPermissions().then((r) => r.data) })

export const useCreateRole = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: createRole,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['roles'] }),
  })
}

export const useUpdateRole = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }) => updateRole(id, data),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: ['roles', 'list'] })
      qc.invalidateQueries({ queryKey: ['roles', id] })
    },
  })
}

export const useDeleteRole = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: deleteRole,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['roles'] }),
  })
}
