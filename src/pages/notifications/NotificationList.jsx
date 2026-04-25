import { useState } from 'react'
import { Bell, CheckCheck, Trash2, Circle, Mail, MailOpen } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import PageHeader from '@/components/common/PageHeader'
import EmptyState from '@/components/common/EmptyState'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import Pagination from '@/components/common/Pagination'
import {
  useNotifications,
  useMarkAsRead,
  useMarkAllAsRead,
  useDeleteNotification,
} from '@/hooks/useNotifications'
import { formatRelativeTime } from '@/utils/formatters'
import usePageTitle from '@/hooks/usePageTitle'
import { cn } from '@/lib/utils'

export default function NotificationList() {
  usePageTitle('Notifications')

  const [page, setPage] = useState(1)
  const { data, isLoading } = useNotifications({ page, per_page: 20 })
  const markRead = useMarkAsRead()
  const markAllRead = useMarkAllAsRead()
  const remove = useDeleteNotification()

  const notifications = data?.data ?? []
  const pagination = data?.meta ?? data?.pagination ?? null

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications"
        subtitle="Stay updated on your properties and activities"
        breadcrumbs={[{ label: 'Dashboard', href: '/' }, { label: 'Notifications' }]}
        actions={[
          {
            label: 'Mark all read',
            icon: CheckCheck,
            onClick: () => markAllRead.mutate(),
            variant: 'outline',
          },
        ]}
      />

      {isLoading && <LoadingSpinner />}

      {!isLoading && notifications.length === 0 && (
        <EmptyState
          icon={Bell}
          title="No notifications"
          description="You're all caught up! New notifications will appear here."
        />
      )}

      {!isLoading && notifications.length > 0 && (
        <div className="space-y-2">
          {notifications.map((n) => (
            <Card
              key={n.id}
              className={cn(
                'transition-colors cursor-pointer hover:shadow-sm',
                !n.read_at && 'border-l-4 border-l-primary bg-primary/5',
              )}
              onClick={() => {
                if (!n.read_at) markRead.mutate(n.id)
              }}
            >
              <CardContent className="flex items-start gap-4 p-4">
                <div className="mt-0.5 shrink-0">
                  {n.read_at ? (
                    <MailOpen className="size-5 text-muted-foreground" />
                  ) : (
                    <Mail className="size-5 text-primary" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className={cn('text-sm', !n.read_at && 'font-semibold')}>
                        {n.title ?? n.data?.title ?? 'Notification'}
                      </p>
                      <p className="text-sm text-muted-foreground mt-0.5 line-clamp-2">
                        {n.message ?? n.data?.message ?? n.body ?? ''}
                      </p>
                    </div>
                    {n.type && (
                      <Badge variant="secondary" className="shrink-0 text-xs capitalize">
                        {String(n.type).replace(/_/g, ' ')}
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-3 mt-2">
                    <span className="text-xs text-muted-foreground">
                      {formatRelativeTime(n.created_at)}
                    </span>
                    {!n.read_at && (
                      <Circle className="size-2 fill-primary text-primary" />
                    )}
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="shrink-0 size-8 text-muted-foreground hover:text-destructive"
                  onClick={(e) => {
                    e.stopPropagation()
                    remove.mutate(n.id)
                  }}
                >
                  <Trash2 className="size-4" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {pagination && pagination.last_page > 1 && (
        <Pagination
          currentPage={pagination.current_page}
          lastPage={pagination.last_page}
          total={pagination.total}
          onPageChange={setPage}
        />
      )}
    </div>
  )
}
