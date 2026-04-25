import { Bell, Check, Info, AlertTriangle, CheckCircle2 } from 'lucide-react'

import { useTenantPortalNotifications } from '@/hooks/useTenantPortal'
import { formatRelativeTime } from '@/utils/formatters'
import { cn } from '@/lib/utils'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

const TYPE_CONFIG = {
  info:    { icon: Info,           color: 'text-blue-500',  bg: 'bg-blue-50 dark:bg-blue-950/30' },
  warning: { icon: AlertTriangle,  color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-950/30' },
  success: { icon: CheckCircle2,   color: 'text-green-500', bg: 'bg-green-50 dark:bg-green-950/30' },
  default: { icon: Bell,           color: 'text-primary',   bg: 'bg-primary/5' },
}

export default function TenantPortalNotifications() {
  const { data, isLoading } = useTenantPortalNotifications()
  const notifications = data?.data ?? data ?? []

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Notifications</h1>
        <p className="text-sm text-muted-foreground">Stay updated with your tenancy</p>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-16 rounded-xl" />
          ))}
        </div>
      ) : !Array.isArray(notifications) || notifications.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Bell className="size-12 text-muted-foreground mb-2" />
            <p className="text-sm text-muted-foreground">No notifications yet.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {notifications.map((n) => {
            const config = TYPE_CONFIG[n.type] ?? TYPE_CONFIG.default
            const Icon = config.icon
            const isUnread = !n.read_at

            return (
              <Card
                key={n.id}
                className={cn(isUnread && 'border-primary/20 bg-primary/[0.02]')}
              >
                <CardContent className="flex items-start gap-3 p-4">
                  <div className={cn('size-9 rounded-lg flex items-center justify-center shrink-0', config.bg)}>
                    <Icon className={cn('size-4', config.color)} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className={cn('text-sm', isUnread ? 'font-semibold' : 'font-medium')}>
                        {n.title ?? n.message}
                      </p>
                      <span className="text-[10px] text-muted-foreground shrink-0 mt-0.5">
                        {formatRelativeTime(n.created_at)}
                      </span>
                    </div>
                    {n.title && n.message && (
                      <p className="text-sm text-muted-foreground mt-0.5 line-clamp-2">{n.message}</p>
                    )}
                  </div>
                  {isUnread && (
                    <div className="size-2 rounded-full bg-primary shrink-0 mt-2" />
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
