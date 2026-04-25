import apiClient from '@/config/axios'

export const getLeases = (params) =>
  apiClient.get('/leases', { params })

export const getMyLease = () =>
  apiClient.get('/leases/my-lease')

export const getExpiringLeases = (params) =>
  apiClient.get('/leases/expiring', { params })

export const createLease = (data) =>
  apiClient.post('/leases', data)

export const getLease = (id) =>
  apiClient.get(`/leases/${id}`)

export const updateLease = (id, data) =>
  apiClient.put(`/leases/${id}`, data)

export const terminateLease = (id, data) =>
  apiClient.post(`/leases/${id}/terminate`, data)

export const renewLease = (id, data) =>
  apiClient.post(`/leases/${id}/renew`, data)

export const downloadLeaseDocument = (id) =>
  apiClient.get(`/leases/${id}/document`, { responseType: 'blob' })
