import apiClient from '@/config/axios'

export const getRoles       = ()         => apiClient.get('/roles')
export const getRole        = (id)       => apiClient.get(`/roles/${id}`)
export const createRole     = (data)     => apiClient.post('/roles', data)
export const updateRole     = (id, data) => apiClient.put(`/roles/${id}`, data)
export const deleteRole     = (id)       => apiClient.delete(`/roles/${id}`)
export const getAllPermissions = ()      => apiClient.get('/roles/permissions')
