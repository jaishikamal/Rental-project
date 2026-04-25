import apiClient from '@/config/axios'

export const exportTenants = (params) =>
  apiClient.get('/exports/tenants', { params, responseType: 'blob' })

export const exportPayments = (params) =>
  apiClient.get('/exports/payments', { params, responseType: 'blob' })

export const exportMaintenance = (params) =>
  apiClient.get('/exports/maintenance', { params, responseType: 'blob' })
