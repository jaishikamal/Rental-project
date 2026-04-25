import { useNavigate } from 'react-router-dom'
import {
  Building2,
  Users,
  FileText,
  DollarSign,
  Wrench,
  ArrowRight,
  AlertTriangle,
  TrendingUp,
  Home,
} from 'lucide-react'

import { useLandlordPortalDashboard } from '@/hooks/useLandlordPortal'
import { ROUTES } from '@/config/routes'
import { formatCurrency, formatDate, formatRelativeTime } from '@/utils/formatters'
import { cn } from '@/lib/utils'
import useAuthStore from '@/store/authStore'
import RevenueChart from '@/components/charts/RevenueChart'
import StatusBadge from '@/components/common/StatusBadge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'

function StatCard({ title, value, subtitle, icon: Icon, color = 'blue', isLoading }) {
  const colorMap = {
    blue:   'bg-blue-50 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400',
    green:  'bg-green-50 text-green-600 dark:bg-green-950/30 dark:text-green-400',
    amber:  'bg-amber-50 text-amber-600 dark:bg-amber-950/30 dark:text-amber-400',
    red:    'bg-red-50 text-red-600 dark:bg-red-950/30 dark:text-red-400',
    purple: 'bg-purple-50 text-purple-600 dark:bg-purple-950/30 dark:text-purple-400',
  }

  if (isLoading) return <Skeleton className="h-24 rounded-xl" />

  return (
    <Card>
      <CardContent className="flex items-center gap-4 p-4">
        <div className={cn('size-11 rounded-lg flex items-center justify-center shrink-0', colorMap[color])}>
          <Icon className="size-5" />
        </div>
        <div>
          <p className="text-2xl font-bold">{value}</p>
          <p className="text-xs text-muted-foreground">{title}</p>
          {subtitle && <p className="text-[11px] text-muted-foreground">{subtitle}</p>}
        </div>
      </CardContent>
    </Card>
  )
}

export default function LandlordPortalHome() {
  const { user } = useAuthStore()
  const navigate = useNavigate()
  const { data, isLoading } = useLandlordPortalDashboard()

  const dashboard = data?.data ?? data ?? {}
  const stats = dashboard.stats ?? {}
  const revenueData = dashboard.revenue_chart ?? []
  const properties = dashboard.properties ?? []
  const expiringLeases = dashboard.expiring_leases ?? []
  const recentPayments = dashboard.recent_payments ?? []
  const overdueAlerts = dashboard.overdue_alerts ?? []

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Welcome, {user?.name?.split(' ')[0]}!</h1>
        <p className="text-sm text-muted-foreground">Here's your property portfolio overview.</p>
      </div>

      {/* Overdue alerts */}
      {overdueAlerts.length > 0 && (
        <div className="flex items-center gap-3 p-4 rounded-lg border border-destructive/30 bg-destructive/5">
          <AlertTriangle className="size-5 text-destructive shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-medium text-destructive">
              {overdueAlerts.length} overdue payment{overdueAlerts.length !== 1 ? 's' : ''} requiring attention
            </p>
          </div>
          <Button size="sm" variant="destructive" onClick={() => navigate(`${ROUTES.PORTAL.LANDLORD}/revenue`)}>
            View
          </Button>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          title="Properties"
          value={stats.total_properties ?? 0}
          icon={Building2}
          color="blue"
          isLoading={isLoading}
        />
        <StatCard
          title="Total Units"
          value={stats.total_units ?? 0}
          subtitle={stats.occupied_units ? `${stats.occupied_units} occupied` : undefined}
          icon={Home}
          color="purple"
          isLoading={isLoading}
        />
        <StatCard
          title="Active Tenants"
          value={stats.active_tenants ?? 0}
          icon={Users}
          color="green"
          isLoading={isLoading}
        />
        <StatCard
          title="Monthly Revenue"
          value={formatCurrency(stats.monthly_revenue ?? 0)}
          icon={DollarSign}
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

      {/* Revenue chart */}
      {revenueData.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="size-4" />
              Revenue (Last 6 Months)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <RevenueChart data={revenueData} isLoading={isLoading} height={250} />
          </CardContent>
        </Card>
      )}

      {/* Properties mini-grid */}
      {properties.length > 0 && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base">My Properties</CardTitle>
            <Button variant="ghost" size="sm" onClick={() => navigate(`${ROUTES.PORTAL.LANDLORD}/properties`)}>
              View All <ArrowRight className="size-4 ml-1" />
            </Button>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {properties.slice(0, 3).map((p) => (
                <div key={p.id} className="rounded-lg border p-3">
                  <h4 className="text-sm font-medium truncate">{p.name}</h4>
                  <p className="text-xs text-muted-foreground">{p.address}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge variant="outline" className="text-[10px]">
                      {p.total_units ?? 0} units
                    </Badge>
                    <Badge variant="outline" className="text-[10px]">
                      {p.occupied_units ?? 0} occupied
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Two columns: Expiring Leases + Recent Payments */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Expiring Leases */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base">Expiring Leases</CardTitle>
            <Button variant="ghost" size="sm" onClick={() => navigate(`${ROUTES.PORTAL.LANDLORD}/leases`)}>
              View All <ArrowRight className="size-4 ml-1" />
            </Button>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-12" />)}</div>
            ) : expiringLeases.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">No leases expiring soon.</p>
            ) : (
              <div className="space-y-3">
                {expiringLeases.slice(0, 5).map((l) => (
                  <div key={l.id} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">{l.tenant_name}</p>
                      <p className="text-xs text-muted-foreground">{l.property_name} · {l.unit_name}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-amber-600 font-medium">
                        Expires {formatDate(l.end_date, 'dd MMM')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Payments */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base">Recent Payments</CardTitle>
            <Button variant="ghost" size="sm" onClick={() => navigate(`${ROUTES.PORTAL.LANDLORD}/revenue`)}>
              View All <ArrowRight className="size-4 ml-1" />
            </Button>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-12" />)}</div>
            ) : recentPayments.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">No recent payments.</p>
            ) : (
              <div className="space-y-3">
                {recentPayments.slice(0, 5).map((p) => (
                  <div key={p.id} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">{p.tenant_name}</p>
                      <p className="text-xs text-muted-foreground">{formatRelativeTime(p.payment_date ?? p.created_at)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold">{formatCurrency(p.amount)}</span>
                      <StatusBadge status={p.status} type="payment" />
                    </div>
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
