import apiClient from '@/config/axios'

export const getUsers            = (params)     => apiClient.get('/users', { params })
export const getUser             = (id)         => apiClient.get(`/users/${id}`)
export const createUser          = (data)       => apiClient.post('/users', data)
export const updateUser          = (id, data)   => apiClient.put(`/users/${id}`, data)
export const deleteUser          = (id)         => apiClient.delete(`/users/${id}`)
export const assignRole          = (id, data)   => apiClient.post(`/users/${id}/assign-role`, data)
export const revokeRole          = (id, data)   => apiClient.post(`/users/${id}/revoke-role`, data)
export const getUserPermissions  = (id)         => apiClient.get(`/users/${id}/permissions`)
export const toggleActive        = (id)         => apiClient.post(`/users/${id}/toggle-active`)
