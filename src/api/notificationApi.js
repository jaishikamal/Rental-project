import apiClient from '@/config/axios'

export const getNotifications = (params) => apiClient.get('/notifications', { params })
export const getUnreadCount   = ()       => apiClient.get('/notifications/unread-count')
export const markAsRead       = (id)     => apiClient.put(`/notifications/${id}/read`)
export const markAllAsRead    = ()       => apiClient.put('/notifications/read-all')
export const deleteNotification = (id)  => apiClient.delete(`/notifications/${id}`)
