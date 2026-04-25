import apiClient from '@/config/axios'

export const getPayments = (params) =>
  apiClient.get('/payments', { params })

export const getMyPayments = (params) =>
  apiClient.get('/payments/my-payments', { params })

export const getOverduePayments = (params) =>
  apiClient.get('/payments/overdue', { params })

export const getPaymentStats = (params) =>
  apiClient.get('/payments/stats', { params })

export const generateMonthlyPayments = () =>
  apiClient.post('/payments/generate-monthly')

export const createPayment = (data) =>
  apiClient.post('/payments', data)

export const getPayment = (id) =>
  apiClient.get(`/payments/${id}`)

export const deletePayment = (id) =>
  apiClient.delete(`/payments/${id}`)

export const recordPayment = (id, formData) =>
  apiClient.post(`/payments/${id}/record`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

export const downloadReceipt = (id) =>
  apiClient.get(`/payments/${id}/receipt`, { responseType: 'blob' })
