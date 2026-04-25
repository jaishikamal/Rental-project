import apiClient from '@/config/axios'

export const getOccupancyReport        = (params) => apiClient.get('/reports/occupancy',   { params })
export const getRevenueReport          = (params) => apiClient.get('/reports/revenue',     { params })
export const getMaintenanceReport      = (params) => apiClient.get('/reports/maintenance', { params })
export const getTenantReport           = (params) => apiClient.get('/reports/tenant',      { params })
export const getPaymentCollectionReport = (params) => apiClient.get('/reports/collection', { params })
export const exportReport              = (data)   => apiClient.post('/reports/export', data)
