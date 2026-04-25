import apiClient from '@/config/axios'

export const getTenants = (params) =>
  apiClient.get('/tenants', { params })

export const createTenant = (formData) =>
  apiClient.post('/tenants', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

export const getTenant = (id) =>
  apiClient.get(`/tenants/${id}`)

/**
 * Laravel method-spoofing via query string for multipart uploads.
 */
export const updateTenant = (id, formData) => {
  const fd =
    formData instanceof FormData
      ? formData
      : Object.entries(formData).reduce((acc, [k, v]) => {
          acc.append(k, v)
          return acc
        }, new FormData())
  return apiClient.post(`/tenants/${id}?_method=PUT`, fd, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
}

export const deleteTenant = (id) =>
  apiClient.delete(`/tenants/${id}`)

export const blacklistTenant = (id, data) =>
  apiClient.post(`/tenants/${id}/blacklist`, data)

export const verifyTenant = (id) =>
  apiClient.post(`/tenants/${id}/verify`)

export const getTenantLeaseHistory = (id) =>
  apiClient.get(`/tenants/${id}/leases`)

export const getTenantPaymentHistory = (id) =>
  apiClient.get(`/tenants/${id}/payments`)

export const getTenantDocuments = (id) =>
  apiClient.get(`/tenants/${id}/documents`)
