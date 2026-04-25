import apiClient from '@/config/axios'

export const getSettings        = ()        => apiClient.get('/settings')
export const updateSettings     = (data)    => apiClient.put('/settings', data)
export const getSettingsByGroup = (group)   => apiClient.get(`/settings/group/${group}`)
export const getPublicSettings  = ()        => apiClient.get('/settings/public')
