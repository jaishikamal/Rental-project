import apiClient from '@/config/axios'

export const getTenantPortalDashboard = () =>
  apiClient.get('/tenant-portal/dashboard')

export const getTenantPortalLease = () =>
  apiClient.get('/tenant-portal/lease')

export const getTenantPortalPayments = (params) =>
  apiClient.get('/tenant-portal/payments', { params })

export const getTenantPortalMaintenance = (params) =>
  apiClient.get('/tenant-portal/maintenance', { params })

export const submitTenantPortalMaintenance = (formData) =>
  apiClient.post('/tenant-portal/maintenance', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

export const downloadTenantPortalLeaseDocument = () =>
  apiClient.get('/tenant-portal/lease-document', { responseType: 'blob' })

export const getTenantPortalDocuments = () =>
  apiClient.get('/tenant-portal/documents')

export const uploadTenantPortalDocument = (formData) =>
  apiClient.post('/tenant-portal/documents', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

export const getTenantPortalNotifications = () =>
  apiClient.get('/tenant-portal/notifications')

export const updateTenantContactInfo = (data) =>
  apiClient.put('/tenant-portal/contact-info', data)
