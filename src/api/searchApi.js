import apiClient from '@/config/axios'

export const globalSearch            = (q)       => apiClient.get('/search', { params: { q } })
export const advancedPropertySearch  = (params)  => apiClient.get('/search/properties', { params })
export const advancedTenantSearch    = (params)  => apiClient.get('/search/tenants',    { params })
