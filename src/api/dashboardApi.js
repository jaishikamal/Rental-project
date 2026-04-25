import apiClient from '@/config/axios'

export const getAdminDashboard       = () => apiClient.get('/dashboard/admin')
export const getLandlordDashboard    = () => apiClient.get('/dashboard/landlord')
export const getTenantDashboard      = () => apiClient.get('/dashboard/tenant')
export const getMaintenanceDashboard = () => apiClient.get('/dashboard/maintenance')
