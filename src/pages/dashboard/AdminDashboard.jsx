import { useEffect, useMemo, useTransition } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import {
  Building2, Home, DollarSign, AlertCircle,
  FileText, Clock, Wrench, RefreshCw,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Alert, AlertDescription } from '@/components/ui/alert'
import useUiStore from '@/store/uiStore'
import { useAdminDashboard } from '@/hooks/useDashboard'
import StatCard from '@/components/common/StatCard'
import StatusBadge from '@/components/common/StatusBadge'
import DataTable from '@/components/common/DataTable'
import RevenueChart from '@/components/charts/RevenueChart'
import OccupancyGauge from '@/components/charts/OccupancyGauge'
import PaymentStatusChart from '@/components/charts/PaymentStatusChart'
import MaintenanceCategoryChart from '@/components/charts/MaintenanceCategoryChart'
import { formatCurrency, formatDate, formatRelativeTime } from '@/utils/formatters'

// ── Skeleton layout ───────────────────────────────────────────────────────────
function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i}><CardContent className="p-6 space-y-3">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-9 w-32" />
            <Skeleton className="h-4 w-20" />
          </CardContent></Card>
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2"><Skeleton className="h-64 w-full rounded-lg" /></div>
        <Skeleton className="h-64 w-full rounded-lg" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <Card key={i}><CardContent className="p-6 space-y-3">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-9 w-32" />
          </CardContent></Card>
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Skeleton className="h-64 w-full rounded-lg" />
        <Skeleton className="h-64 w-full rounded-lg" />
      </div>
      <Skeleton className="h-80 w-full rounded-lg" />
    </div>
  )
}

// ── Reusable alert card ───────────────────────────────────────────────────────
function AlertCard({ title, children }) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 pt-0">{children}</CardContent>
    </Card>
  )
}

// ── Main component ────────────────────────────────────────────────────────────
export default function AdminDashboard() {
  const navigate    = useNavigate()
  const { setPageTitle, setBreadcrumbs } = useUiStore()
  const [, startTransition] = useTransition()
  const { data, isLoading, isError, refetch } = useAdminDashboard()

  useEffect(() => {
    setPageTitle('Admin Dashboard')
    setBreadcrumbs([{ label: 'Dashboard' }])
    return () => setBreadcrumbs([])
  }, [setPageTitle, setBreadcrumbs])

  const revenueData = useMemo(
    () => data?.charts?.monthly_revenue_12months ?? [],
    [data],
  )
  const paymentDist = useMemo(
    () => data?.charts?.payment_status_distribution ?? [],
    [data],
  )
  const maintenanceByCategory = useMemo(
    () => data?.charts?.maintenance_by_category ?? [],
    [data],
  )

  const goTo = (path) => startTransition(() => navigate(path))

  if (isLoading) return <DashboardSkeleton />

  if (isError) {
    return (
      <Alert variant="destructive" className="max-w-lg">
        <AlertCircle className="size-4" />
        <AlertDescription className="flex items-center justify-between gap-4">
          Failed to load dashboard data.
          <Button size="sm" variant="outline" onClick={() => refetch()}>
            <RefreshCw className="mr-2 size-4" /> Retry
          </Button>
        </AlertDescription>
      </Alert>
    )
  }

  const s = data?.summary ?? {}
  const alerts = data?.alerts ?? {}
  const activity = data?.recent_activity ?? {}

  // ── ROW 1 — 4 StatCards ──────────────────────────────────────────────────
  // ── ROW 2 — Revenue + Gauge ──────────────────────────────────────────────
  // ── ROW 3 — 3 StatCards ──────────────────────────────────────────────────
  // ── ROW 4 — PaymentStatus + MaintenanceCategory ──────────────────────────
  // ── ROW 5 — Alert cards ──────────────────────────────────────────────────
  // ── ROW 6 — Recent Activity Tabs ─────────────────────────────────────────

  const leaseColumns = [
    { key: 'tenant_name', label: 'Tenant' },
    { key: 'unit',        label: 'Unit' },
    { key: 'start_date',  label: 'Start',  render: (r) => formatDate(r.start_date) },
    { key: 'end_date',    label: 'End',    render: (r) => formatDate(r.end_date) },
    { key: 'rent_amount', label: 'Rent',   render: (r) => formatCurrency(r.rent_amount) },
    { key: 'status',      label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ]
  const paymentColumns = [
    { key: 'tenant_name',     label: 'Tenant' },
    { key: 'amount',          label: 'Amount',  render: (r) => formatCurrency(r.amount) },
    { key: 'payment_method',  label: 'Method' },
    { key: 'payment_date',    label: 'Date',    render: (r) => formatDate(r.payment_date) },
    { key: 'status',          label: 'Status',  render: (r) => <StatusBadge status={r.status} /> },
  ]
  const maintenanceColumns = [
    { key: 'title',      label: 'Title' },
    { key: 'unit',       label: 'Unit' },
    { key: 'priority',   label: 'Priority', render: (r) => <StatusBadge status={r.priority} /> },
    { key: 'status',     label: 'Status',   render: (r) => <StatusBadge status={r.status} /> },
    { key: 'created_at', label: 'Created',  render: (r) => formatRelativeTime(r.created_at) },
  ]
  const userColumns = [
    { key: 'name',       label: 'Name' },
    { key: 'email',      label: 'Email' },
    { key: 'roles',      label: 'Role',   render: (r) => (
      <Badge variant="outline" className="capitalize">
        {Array.isArray(r.roles) ? r.roles[0] : r.role ?? '—'}
      </Badge>
    )},
    { key: 'created_at', label: 'Joined', render: (r) => formatDate(r.created_at) },
  ]

  return (
    <div className="space-y-6">
      {/* ── ROW 1 — Summary StatCards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Properties"
          value={s.total_properties ?? 0}
          subtitle={s.new_properties_this_month != null ? `+${s.new_properties_this_month} this month` : undefined}
          icon={Building2}
          color="blue"
        />
        <StatCard
          title="Occupied / Total Units"
          value={`${s.occupied_units ?? 0}/${s.total_units ?? 0}`}
          subtitle={`${s.occupancy_rate_percent ?? 0}% occupied`}
          icon={Home}
          color="green"
        />
        <StatCard
          title="Monthly Revenue"
          value={formatCurrency(s.monthly_revenue)}
          trend={
            s.revenue_change_percent != null
              ? { value: `${Math.abs(s.revenue_change_percent)}%`, isPositive: s.revenue_change_percent >= 0 }
              : undefined
          }
          icon={DollarSign}
          color="purple"
        />
        <StatCard
          title="Overdue Payments"
          value={s.overdue_payments ?? 0}
          subtitle={s.overdue_amount != null ? `${formatCurrency(s.overdue_amount)} total` : undefined}
          icon={AlertCircle}
          color="red"
        />
      </div>

      {/* ── ROW 2 — Revenue chart + Occupancy gauge ── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2">
          <RevenueChart data={revenueData} title="Revenue — Last 12 Months" />
        </div>
        <OccupancyGauge
          rate={s.occupancy_rate_percent ?? 0}
          totalUnits={s.total_units ?? 0}
          occupiedUnits={s.occupied_units ?? 0}
        />
      </div>

      {/* ── ROW 3 — Lease / expiry / maintenance StatCards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Active Leases"
          value={s.active_leases ?? 0}
          icon={FileText}
          color="blue"
        />
        <StatCard
          title="Expiring in 30 Days"
          value={s.expiring_leases_30days ?? 0}
          icon={Clock}
          color="amber"
          onClick={() => goTo('/leases?expiring_in_days=30')}
        />
        <StatCard
          title="Pending Maintenance"
          value={s.pending_maintenance ?? 0}
          icon={Wrench}
          color="amber"
          onClick={() => goTo('/maintenance?status=pending')}
        />
      </div>

      {/* ── ROW 4 — Payment status + Maintenance category charts ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <PaymentStatusChart data={paymentDist} title="Payment Status Distribution" />
        <MaintenanceCategoryChart data={maintenanceByCategory} title="Maintenance by Category" />
      </div>

      {/* ── ROW 5 — Alert cards ── */}
      {(alerts.expiring_leases?.length > 0 ||
        alerts.overdue_payments?.length > 0 ||
        alerts.urgent_maintenance?.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Expiring leases */}
          {alerts.expiring_leases?.length > 0 && (
            <AlertCard title="Expiring Leases">
              {alerts.expiring_leases.map((l) => (
                <div key={l.id} className="flex items-center justify-between text-sm py-1 border-b border-border last:border-0">
                  <div>
                    <p className="font-medium leading-none">{l.tenant_name}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{l.unit}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant="outline"
                      className={l.days_remaining < 7 ? 'border-red-400 text-red-600' : 'border-amber-400 text-amber-600'}
                    >
                      {l.days_remaining}d
                    </Badge>
                    <Link
                      to={`/leases/${l.id}`}
                      className="text-xs text-primary hover:underline"
                    >
                      View
                    </Link>
                  </div>
                </div>
              ))}
            </AlertCard>
          )}

          {/* Overdue payments */}
          {alerts.overdue_payments?.length > 0 && (
            <AlertCard title="Overdue Payments">
              {alerts.overdue_payments.map((p) => (
                <div key={p.id} className="flex items-center justify-between text-sm py-1 border-b border-border last:border-0">
                  <div>
                    <p className="font-medium leading-none">{p.tenant_name}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {formatCurrency(p.amount)} · {p.days_overdue}d overdue
                    </p>
                  </div>
                  <Button size="sm" variant="outline" asChild className="h-7 text-xs">
                    <Link to={`/payments/${p.id}`}>Record</Link>
                  </Button>
                </div>
              ))}
            </AlertCard>
          )}

          {/* Urgent maintenance */}
          {alerts.urgent_maintenance?.length > 0 && (
            <AlertCard title="Urgent Maintenance">
              {alerts.urgent_maintenance.map((m) => (
                <div key={m.id} className="flex items-center justify-between text-sm py-1 border-b border-border last:border-0">
                  <div>
                    <p className="font-medium leading-none">{m.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{m.unit}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={m.priority} />
                    <Link to={`/maintenance/${m.id}`} className="text-xs text-primary hover:underline">
                      View
                    </Link>
                  </div>
                </div>
              ))}
            </AlertCard>
          )}
        </div>
      )}

      {/* ── ROW 6 — Recent Activity Tabs ── */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold">Recent Activity</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <Tabs defaultValue="leases">
            <TabsList className="mb-4">
              <TabsTrigger value="leases">Leases</TabsTrigger>
              <TabsTrigger value="payments">Payments</TabsTrigger>
              <TabsTrigger value="maintenance">Maintenance</TabsTrigger>
              <TabsTrigger value="users">Users</TabsTrigger>
            </TabsList>

            <TabsContent value="leases">
              <DataTable
                columns={leaseColumns}
                data={activity.recent_leases ?? []}
                emptyMessage="No recent leases"
              />
            </TabsContent>

            <TabsContent value="payments">
              <DataTable
                columns={paymentColumns}
                data={activity.recent_payments ?? []}
                emptyMessage="No recent payments"
              />
            </TabsContent>

            <TabsContent value="maintenance">
              <DataTable
                columns={maintenanceColumns}
                data={activity.recent_maintenance ?? []}
                emptyMessage="No recent maintenance requests"
              />
            </TabsContent>

            <TabsContent value="users">
              <DataTable
                columns={userColumns}
                data={activity.recent_registrations ?? []}
                emptyMessage="No recent registrations"
              />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}

