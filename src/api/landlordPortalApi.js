import apiClient from '@/config/axios'

export const getLandlordPortalDashboard = () =>
  apiClient.get('/landlord-portal/dashboard')

export const getLandlordPortalProperties = (params) =>
  apiClient.get('/landlord-portal/properties', { params })

export const getLandlordPortalTenants = () =>
  apiClient.get('/landlord-portal/tenants')

export const getLandlordPortalLeases = (params) =>
  apiClient.get('/landlord-portal/leases', { params })

export const getLandlordPortalRevenue = (params) =>
  apiClient.get('/landlord-portal/revenue', { params })

export const getLandlordPortalMaintenance = (params) =>
  apiClient.get('/landlord-portal/maintenance', { params })

export const getLandlordOccupancyReport = (params) =>
  apiClient.get('/landlord-portal/occupancy-report', { params })

export const getLandlordPaymentReport = (params) =>
  apiClient.get('/landlord-portal/payment-report', { params })
