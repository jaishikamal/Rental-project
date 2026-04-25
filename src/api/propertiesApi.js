import apiClient from '@/config/axios'

export const getProperties = (params) =>
  apiClient.get('/properties', { params })

export const getMyProperties = (params) =>
  apiClient.get('/properties/my-properties', { params })

export const getProperty = (id) =>
  apiClient.get(`/properties/${id}`)

export const createProperty = (formData) =>
  apiClient.post('/properties', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

/**
 * For FormData, Laravel requires POST + _method=PUT (method-spoofing).
 * Append the field before passing formData here, or pass a plain object
 * and this function will convert it.
 */
export const updateProperty = (id, formData) => {
  const fd =
    formData instanceof FormData
      ? formData
      : Object.entries(formData).reduce((acc, [k, v]) => {
          acc.append(k, v)
          return acc
        }, new FormData())
  fd.append('_method', 'PUT')
  return apiClient.post(`/properties/${id}`, fd, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
}

export const deleteProperty = (id) =>
  apiClient.delete(`/properties/${id}`)

export const getPropertyStats = (id) =>
  apiClient.get(`/properties/${id}/stats`)

export const uploadPropertyImages = (id, formData) =>
  apiClient.post(`/properties/${id}/images`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
