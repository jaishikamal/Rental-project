import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import useNotificationStore from '@/store/notificationStore'
import {
  getNotifications,
  getUnreadCount,
  markAllAsRead,
  getNotification,
  markAsRead,
  deleteNotification,
} from '@/api/notificationsApi'

// ── Query keys ────────────────────────────────────────────────────────────────
export const notificationKeys = {
  all:         ()    => ['notifications'],
  list:        (p)   => ['notifications', 'list', p],
  unreadCount: ()    => ['notifications', 'unread-count'],
  detail:      (id)  => ['notifications', id],
}

// ── Queries ───────────────────────────────────────────────────────────────────
export function useNotifications(params) {
  return useQuery({
    queryKey: notificationKeys.list(params),
    queryFn:  () => getNotifications(params).then((r) => r.data),
  })
}

export function useUnreadCount() {
  const { setUnreadCount } = useNotificationStore()
  return useQuery({
    queryKey: notificationKeys.unreadCount(),
    queryFn:  () =>
      getUnreadCount().then((r) => {
        setUnreadCount(r.data?.count ?? 0)
        return r.data
      }),
    refetchInterval: 60_000, // poll every 60 s
    staleTime:       30_000,
  })
}

export function useNotification(id) {
  return useQuery({
    queryKey: notificationKeys.detail(id),
    queryFn:  () => getNotification(id).then((r) => r.data),
    enabled:  !!id,
  })
}

// ── Mutations ─────────────────────────────────────────────────────────────────
export function useMarkAsRead() {
  const qc = useQueryClient()
  const { setUnreadCount } = useNotificationStore()
  return useMutation({
    mutationFn: (id) => markAsRead(id),
    onSuccess: (_, id) => {
      qc.invalidateQueries({ queryKey: notificationKeys.detail(id) })
      qc.invalidateQueries({ queryKey: notificationKeys.all() })
      qc.invalidateQueries({ queryKey: notificationKeys.unreadCount() })
    },
    onError: (err) => toast.error(err?.message ?? 'Failed to mark as read'),
  })
}

export function useMarkAllAsRead() {
  const qc = useQueryClient()
  const { reset } = useNotificationStore()
  return useMutation({
    mutationFn: () => markAllAsRead(),
    onSuccess: () => {
      reset()
      qc.invalidateQueries({ queryKey: notificationKeys.all() })
      qc.invalidateQueries({ queryKey: notificationKeys.unreadCount() })
      toast.success('All notifications marked as read')
    },
    onError: (err) => toast.error(err?.message ?? 'Failed to mark all as read'),
  })
}

export function useDeleteNotification() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id) => deleteNotification(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: notificationKeys.all() })
      qc.invalidateQueries({ queryKey: notificationKeys.unreadCount() })
    },
    onError: (err) => toast.error(err?.message ?? 'Failed to delete notification'),
  })
}
