import { useEffect, useMemo, useTransition } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import {
  Building2, Home, DollarSign, Wrench, AlertCircle,
  Plus, Users, FileText, BarChart2, RefreshCw,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'
import { Alert, AlertDescription } from '@/components/ui/alert'
import useUiStore from '@/store/uiStore'
import { useLandlordDashboard } from '@/hooks/useDashboard'
import { usePermission } from '@/hooks/usePermission'
import StatCard from '@/components/common/StatCard'
import StatusBadge from '@/components/common/StatusBadge'
import RevenueChart from '@/components/charts/RevenueChart'
import OccupancyChart from '@/components/charts/OccupancyChart'
import { formatCurrency, formatDate } from '@/utils/formatters'

// ── Skeleton ──────────────────────────────────────────────────────────────────
function LandlordSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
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
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-lg" />)}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Skeleton className="h-64 rounded-lg" />
        <Skeleton className="h-64 rounded-lg" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-48 rounded-lg" />)}
      </div>
    </div>
  )
}

// ── Property mini-card ────────────────────────────────────────────────────────
function PropertyMiniCard({ property }) {
  const occupancyPct = property.total_units > 0
    ? Math.round((property.occupied_units / property.total_units) * 100)
    : 0

  return (
    <Card className="overflow-hidden">
      {/* Image */}
      <div className="h-32 bg-muted overflow-hidden">
        {property.primary_image ? (
          <img
            src={property.primary_image}
            alt={property.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Building2 className="size-10 text-muted-foreground/40" />
          </div>
        )}
      </div>
      <CardContent className="p-4 space-y-3">
        <div>
          <h3 className="font-semibold text-sm leading-tight truncate">{property.title}</h3>
          <p className="text-xs text-muted-foreground">{property.city}</p>
        </div>
        <div className="space-y-1">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Occupancy</span>
            <span>{property.occupied_units}/{property.total_units} units · {occupancyPct}%</span>
          </div>
          <Progress value={occupancyPct} className="h-1.5" />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-muted-foreground">
            Revenue: <span className="text-foreground">{formatCurrency(property.monthly_revenue)}</span>
          </span>
          <Button size="sm" variant="outline" asChild className="h-7 text-xs">
            <Link to={`/properties/${property.id}`}>View</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

// ── Main component ────────────────────────────────────────────────────────────
export default function LandlordDashboard() {
  const navigate   = useNavigate()
  const { setPageTitle, setBreadcrumbs } = useUiStore()
  const { can }    = usePermission()
  const [, startTransition] = useTransition()
  const { data, isLoading, isError, refetch } = useLandlordDashboard()

  useEffect(() => {
    setPageTitle('My Dashboard')
    setBreadcrumbs([{ label: 'Dashboard' }])
    return () => setBreadcrumbs([])
  }, [setPageTitle, setBreadcrumbs])

  const revenueData = useMemo(() => data?.charts?.monthly_revenue_6months ?? [], [data])
  const occupancyData = useMemo(() => data?.charts?.occupancy_monthly ?? [], [data])

  const goTo = (path) => startTransition(() => navigate(path))

  if (isLoading) return <LandlordSkeleton />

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
  const expiringLeases  = data?.expiring_leases  ?? []
  const recentPayments  = data?.recent_payments  ?? []
  const myProperties    = data?.my_properties    ?? []

  const quickActions = [
    ...(can('properties-create')
      ? [{ label: 'Add Property', icon: Plus, onClick: () => goTo('/properties/create') }]
      : []),
    { label: 'View All Tenants', icon: Users,     onClick: () => goTo('/tenants') },
    { label: 'View Leases',      icon: FileText,  onClick: () => goTo('/leases') },
    { label: 'Revenue Report',   icon: BarChart2, onClick: () => goTo('/reports/revenue') },
  ]

  return (
    <div className="space-y-6">
      {/* ── ROW 1 — Summary StatCards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="My Properties"    value={s.my_properties ?? 0}      icon={Building2} color="blue" />
        <StatCard title="Occupied Units"   value={s.occupied_units ?? 0}     icon={Home}      color="green" />
        <StatCard
          title="Monthly Revenue"
          value={formatCurrency(s.monthly_revenue)}
          icon={DollarSign}
          color="purple"
          trend={
            s.revenue_change_percent != null
              ? { value: `${Math.abs(s.revenue_change_percent)}%`, isPositive: s.revenue_change_percent >= 0 }
              : undefined
          }
        />
        <StatCard title="Pending Maintenance" value={s.pending_maintenance ?? 0} icon={Wrench} color="amber" />
      </div>

      {/* ── ROW 2 — Revenue chart + Occupancy chart ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <RevenueChart data={revenueData} title="Revenue — Last 6 Months" />
        <OccupancyChart data={occupancyData} title="Occupancy (%) — Monthly" />
      </div>

      {/* ── ROW 3 — Quick Actions ── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {quickActions.map(({ label, icon: Icon, onClick }) => (
          <Card
            key={label}
            className="cursor-pointer hover:shadow-md transition-shadow"
            onClick={onClick}
          >
            <CardContent className="flex flex-col items-center justify-center gap-2 p-5">
              <div className="size-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Icon className="size-5 text-primary" />
              </div>
              <span className="text-xs font-medium text-center">{label}</span>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* ── ROW 4 — Expiring leases + Recent payments ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Expiring leases */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">Expiring Leases</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 pt-0">
            {expiringLeases.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4 text-center">No expiring leases</p>
            ) : (
              expiringLeases.slice(0, 5).map((l) => (
                <div key={l.id} className="flex items-center justify-between text-sm py-1.5 border-b border-border last:border-0">
                  <div>
                    <p className="font-medium leading-none">{l.tenant_name}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{l.unit_number}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">{formatDate(l.end_date)}</span>
                    <Badge
                      variant="outline"
                      className={l.days_remaining < 14 ? 'border-red-400 text-red-600' : 'border-amber-400 text-amber-600'}
                    >
                      {l.days_remaining}d
                    </Badge>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Recent payments */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">Recent Payments</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 pt-0">
            {recentPayments.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4 text-center">No recent payments</p>
            ) : (
              recentPayments.slice(0, 5).map((p) => (
                <div key={p.id} className="flex items-center justify-between text-sm py-1.5 border-b border-border last:border-0">
                  <div>
                    <p className="font-medium leading-none">{p.tenant_name}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{formatDate(p.payment_date)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{formatCurrency(p.amount)}</span>
                    <StatusBadge status={p.status} />
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* ── ROW 5 — My Properties cards ── */}
      {myProperties.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold mb-3 text-muted-foreground uppercase tracking-wide">
            My Properties
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {myProperties.map((p) => (
              <PropertyMiniCard key={p.id} property={p} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

