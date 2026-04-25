import apiClient from '@/config/axios'

export const getMaintenanceRequests = (params) =>
  apiClient.get('/maintenance', { params })

export const getMyMaintenanceRequests = (params) =>
  apiClient.get('/maintenance/my-requests', { params })

export const getPendingRequests = () =>
  apiClient.get('/maintenance/pending')

export const createMaintenanceRequest = (formData) =>
  apiClient.post('/maintenance', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

export const getMaintenanceRequest = (id) =>
  apiClient.get(`/maintenance/${id}`)

export const updateMaintenanceRequest = (id, data) =>
  apiClient.put(`/maintenance/${id}`, data)

export const deleteMaintenanceRequest = (id) =>
  apiClient.delete(`/maintenance/${id}`)

export const assignMaintenanceRequest = (id, data) =>
  apiClient.post(`/maintenance/${id}/assign`, data)

export const updateMaintenanceStatus = (id, data) =>
  apiClient.post(`/maintenance/${id}/status`, data)

export const completeMaintenanceRequest = (id, data) =>
  apiClient.post(`/maintenance/${id}/complete`, data)

export const uploadMaintenanceImages = (id, formData) =>
  apiClient.post(`/maintenance/${id}/images`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
