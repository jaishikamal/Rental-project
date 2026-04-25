import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import {
  getUsers,
  getUser,
  createUser,
  updateUser,
  deleteUser,
  assignRole,
  revokeRole,
  getUserPermissions,
  toggleActive,
} from '@/api/usersApi'

// ── Query keys ────────────────────────────────────────────────────────────────
export const userKeys = {
  all:         ()     => ['users'],
  list:        (p)    => ['users', 'list', p],
  detail:      (id)   => ['users', id],
  permissions: (id)   => ['users', id, 'permissions'],
}

// ── Queries ───────────────────────────────────────────────────────────────────
export function useUsers(params) {
  return useQuery({
    queryKey: userKeys.list(params),
    queryFn:  () => getUsers(params).then((r) => r.data),
  })
}

export function useUser(id) {
  return useQuery({
    queryKey: userKeys.detail(id),
    queryFn:  () => getUser(id).then((r) => r.data),
    enabled:  !!id,
  })
}

export function useUserPermissions(id) {
  return useQuery({
    queryKey: userKeys.permissions(id),
    queryFn:  () => getUserPermissions(id).then((r) => r.data),
    enabled:  !!id,
  })
}

// ── Mutations ─────────────────────────────────────────────────────────────────
export function useCreateUser() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data) => createUser(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: userKeys.all() })
      toast.success('User created successfully')
    },
    onError: (err) => toast.error(err?.message ?? 'Failed to create user'),
  })
}

export function useUpdateUser() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }) => updateUser(id, data),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: userKeys.all() })
      qc.invalidateQueries({ queryKey: userKeys.detail(id) })
      toast.success('User updated successfully')
    },
    onError: (err) => toast.error(err?.message ?? 'Failed to update user'),
  })
}

export function useDeleteUser() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id) => deleteUser(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: userKeys.all() })
      toast.success('User deleted successfully')
    },
    onError: (err) => toast.error(err?.message ?? 'Failed to delete user'),
  })
}

export function useAssignRole() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }) => assignRole(id, data),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: userKeys.detail(id) })
      qc.invalidateQueries({ queryKey: userKeys.all() })
      toast.success('Role assigned')
    },
    onError: (err) => toast.error(err?.message ?? 'Failed to assign role'),
  })
}

export function useRevokeRole() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }) => revokeRole(id, data),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: userKeys.detail(id) })
      qc.invalidateQueries({ queryKey: userKeys.all() })
      toast.success('Role revoked')
    },
    onError: (err) => toast.error(err?.message ?? 'Failed to revoke role'),
  })
}

export function useToggleActive() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id) => toggleActive(id),
    onSuccess: (_, id) => {
      qc.invalidateQueries({ queryKey: userKeys.detail(id) })
      qc.invalidateQueries({ queryKey: userKeys.all() })
      toast.success('User status updated')
    },
    onError: (err) => toast.error(err?.message ?? 'Failed to toggle user status'),
  })
}
