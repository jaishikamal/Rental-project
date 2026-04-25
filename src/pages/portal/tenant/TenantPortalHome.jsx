import { useNavigate } from 'react-router-dom'
import {
  FileText,
  CreditCard,
  Wrench,
  FolderOpen,
  ArrowRight,
  AlertTriangle,
  CalendarClock,
  DollarSign,
  CheckCircle2,
} from 'lucide-react'

import { useTenantPortalDashboard } from '@/hooks/useTenantPortal'
import { ROUTES } from '@/config/routes'
import { formatCurrency, formatDate, formatRelativeTime } from '@/utils/formatters'
import { cn } from '@/lib/utils'
import useAuthStore from '@/store/authStore'
import LeaseCountdown from '@/components/common/LeaseCountdown'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import StatusBadge from '@/components/common/StatusBadge'

function StatCard({ title, value, subtitle, icon: Icon, color = 'blue', isLoading }) {
  const colorMap = {
    blue: 'bg-blue-50 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400',
    green: 'bg-green-50 text-green-600 dark:bg-green-950/30 dark:text-green-400',
    amber: 'bg-amber-50 text-amber-600 dark:bg-amber-950/30 dark:text-amber-400',
    red: 'bg-red-50 text-red-600 dark:bg-red-950/30 dark:text-red-400',
  }

  if (isLoading) return <Skeleton className="h-24 rounded-xl" />

  return (
    <Card>
      <CardContent className="flex items-center gap-4 p-4">
        <div className={cn('size-11 rounded-lg flex items-center justify-center', colorMap[color])}>
          <Icon className="size-5" />
        </div>
        <div>
          <p className="text-2xl font-bold">{value}</p>
          <p className="text-xs text-muted-foreground">{title}</p>
          {subtitle && <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>}
        </div>
      </CardContent>
    </Card>
  )
}

export default function TenantPortalHome() {
  const { user } = useAuthStore()
  const navigate = useNavigate()
  const { data, isLoading } = useTenantPortalDashboard()

  const dashboard = data?.data ?? data ?? {}
  const lease = dashboard.lease
  const stats = dashboard.stats ?? {}
  const recentPayments = dashboard.recent_payments ?? []
  const recentMaintenance = dashboard.recent_maintenance ?? []
  const overdueAmount = dashboard.overdue_amount ?? 0

  const quickActions = [
    { label: 'My Lease',    icon: FileText,   to: `${ROUTES.PORTAL.TENANT}/lease`, color: 'text-blue-600' },
    { label: 'Payments',    icon: CreditCard, to: `${ROUTES.PORTAL.TENANT}/payments`, color: 'text-green-600' },
    { label: 'Maintenance', icon: Wrench,     to: `${ROUTES.PORTAL.TENANT}/maintenance`, color: 'text-amber-600' },
    { label: 'Documents',   icon: FolderOpen, to: `${ROUTES.PORTAL.TENANT}/documents`, color: 'text-purple-600' },
  ]

  return (
    <div className="space-y-6">
      {/* Welcome banner */}
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight">Welcome back, {user?.name?.split(' ')[0]}!</h1>
        <p className="text-muted-foreground text-sm">Here's a summary of your tenancy.</p>
      </div>

      {/* Overdue alert */}
      {overdueAmount > 0 && (
        <div className="flex items-center gap-3 p-4 rounded-lg border border-destructive/30 bg-destructive/5">
          <AlertTriangle className="size-5 text-destructive shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-medium text-destructive">
              You have an overdue balance of {formatCurrency(overdueAmount)}
            </p>
            <p className="text-xs text-muted-foreground">Please contact your landlord to arrange payment.</p>
          </div>
          <Button size="sm" variant="destructive" onClick={() => navigate(`${ROUTES.PORTAL.TENANT}/payments`)}>
            View
          </Button>
        </div>
      )}

      {/* Lease summary + stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard
          title="Monthly Rent"
          value={formatCurrency(stats.monthly_rent ?? lease?.rent_amount)}
          icon={DollarSign}
          color="blue"
          isLoading={isLoading}
        />
        <StatCard
          title="Payments Made"
          value={stats.payments_made ?? 0}
          subtitle={stats.payments_total ? `of ${stats.payments_total}` : undefined}
          icon={CheckCircle2}
          color="green"
          isLoading={isLoading}
        />
        <StatCard
          title="Open Requests"
          value={stats.open_maintenance ?? 0}
          icon={Wrench}
          color="amber"
          isLoading={isLoading}
        />
      </div>

      {/* Lease countdown card */}
      {lease && !isLoading && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <CalendarClock className="size-4" />
              Lease Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                  <span className="text-muted-foreground">Property</span>
                  <span className="font-medium">{lease.property_name}</span>
                  <span className="text-muted-foreground">Unit</span>
                  <span className="font-medium">{lease.unit_name}</span>
                  <span className="text-muted-foreground">Period</span>
                  <span className="font-medium">
                    {formatDate(lease.start_date, 'dd MMM yyyy')} – {formatDate(lease.end_date, 'dd MMM yyyy')}
                  </span>
                  <span className="text-muted-foreground">Status</span>
                  <span><StatusBadge status={lease.status} type="lease" /></span>
                </div>
              </div>
              <div className="flex items-center justify-center">
                <LeaseCountdown
                  startDate={lease.start_date}
                  endDate={lease.end_date}
                  status={lease.status}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Quick actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {quickActions.map((action) => {
          const Icon = action.icon
          return (
            <Card
              key={action.to}
              className="cursor-pointer hover:border-primary/30 transition-colors"
              onClick={() => navigate(action.to)}
            >
              <CardContent className="flex flex-col items-center gap-2 p-4 text-center">
                <Icon className={cn('size-7', action.color)} />
                <span className="text-sm font-medium">{action.label}</span>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Recent payments & maintenance */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Recent Payments */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base">Recent Payments</CardTitle>
            <Button variant="ghost" size="sm" onClick={() => navigate(`${ROUTES.PORTAL.TENANT}/payments`)}>
              View All <ArrowRight className="size-4 ml-1" />
            </Button>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-12" />)}</div>
            ) : recentPayments.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">No payments yet.</p>
            ) : (
              <div className="space-y-3">
                {recentPayments.slice(0, 5).map((p) => (
                  <div key={p.id} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">{formatCurrency(p.amount)}</p>
                      <p className="text-xs text-muted-foreground">{formatDate(p.payment_date ?? p.due_date)}</p>
                    </div>
                    <StatusBadge status={p.status} type="payment" />
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Maintenance */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base">Maintenance Requests</CardTitle>
            <Button variant="ghost" size="sm" onClick={() => navigate(`${ROUTES.PORTAL.TENANT}/maintenance`)}>
              View All <ArrowRight className="size-4 ml-1" />
            </Button>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-12" />)}</div>
            ) : recentMaintenance.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">No requests yet.</p>
            ) : (
              <div className="space-y-3">
                {recentMaintenance.slice(0, 5).map((m) => (
                  <div key={m.id} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">{m.title}</p>
                      <p className="text-xs text-muted-foreground">{formatRelativeTime(m.created_at)}</p>
                    </div>
                    <StatusBadge status={m.status} type="maintenance" />
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
