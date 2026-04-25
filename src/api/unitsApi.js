import apiClient from '@/config/axios'

export const getAvailableUnits = (params) =>
  apiClient.get('/units/available', { params })

export const getPropertyUnits = (propertyId, params) =>
  apiClient.get(`/properties/${propertyId}/units`, { params })

export const createUnit = (propertyId, data) =>
  apiClient.post(`/properties/${propertyId}/units`, data)

export const getUnit = (id) =>
  apiClient.get(`/units/${id}`)

export const updateUnit = (id, data) =>
  apiClient.put(`/units/${id}`, data)

export const deleteUnit = (id) =>
  apiClient.delete(`/units/${id}`)

export const changeUnitStatus = (id, data) =>
  apiClient.post(`/units/${id}/change-status`, data)
