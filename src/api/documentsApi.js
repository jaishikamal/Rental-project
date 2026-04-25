import apiClient from '@/config/axios'

export const getDocuments = (params) =>
  apiClient.get('/documents', { params })

export const getExpiredDocuments = () =>
  apiClient.get('/documents/expired')

export const createDocument = (formData) =>
  apiClient.post('/documents', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

export const getDocument = (id) =>
  apiClient.get(`/documents/${id}`)

export const downloadDocument = (id) =>
  apiClient.get(`/documents/${id}/download`, { responseType: 'blob' })

export const verifyDocument = (id) =>
  apiClient.post(`/documents/${id}/verify`)

export const deleteDocument = (id) =>
  apiClient.delete(`/documents/${id}`)
