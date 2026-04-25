import apiClient from '@/config/axios'

export const getNotifications  = (params) => apiClient.get('/notifications', { params })
export const getUnreadCount    = ()        => apiClient.get('/notifications/unread-count')
export const markAllAsRead     = ()        => apiClient.post('/notifications/mark-all-read')
export const getNotification   = (id)      => apiClient.get(`/notifications/${id}`)
export const markAsRead        = (id)      => apiClient.post(`/notifications/${id}/read`)
export const deleteNotification = (id)    => apiClient.delete(`/notifications/${id}`)
