import { useEffect, useTransition } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import {
  Building2, CalendarDays, DollarSign, Wrench,
  CreditCard, FileText, Phone, Bell,
  AlertCircle, Download, RefreshCw,
  CheckCircle, Clock, Info,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Alert, AlertDescription } from '@/components/ui/alert'
import useUiStore from '@/store/uiStore'
import { useTenantDashboard } from '@/hooks/useDashboard'
import { useDownloadReceipt } from '@/hooks/usePayments'
import StatCard from '@/components/common/StatCard'
import StatusBadge from '@/components/common/StatusBadge'
import LeaseCountdown from '@/components/common/LeaseCountdown'
import {
  formatCurrency, formatDate, formatRelativeTime, formatMonthYear, truncateText,
} from '@/utils/formatters'

// ── Notification icon by type ─────────────────────────────────────────────────
const NOTIF_ICONS = {
  payment:     CreditCard,
  maintenance: Wrench,
  lease:       FileText,
  info:        Info,
  success:     CheckCircle,
  warning:     AlertCircle,
}

function NotifIcon({ type }) {
  const Icon = NOTIF_ICONS[type] ?? Bell
  return <Icon className="size-4 text-muted-foreground shrink-0 mt-0.5" />
}

// ── Skeleton ──────────────────────────────────────────────────────────────────
function TenantSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-40 w-full rounded-lg" />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <Card key={i}><CardContent className="p-6 space-y-3">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-9 w-32" />
          </CardContent></Card>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-4">
        {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-lg" />)}
      </div>
      <Skeleton className="h-48 rounded-lg" />
      <Skeleton className="h-48 rounded-lg" />
      <Skeleton className="h-48 rounded-lg" />
    </div>
  )
}

// ── Main component ────────────────────────────────────────────────────────────
export default function TenantDashboard() {
  const navigate   = useNavigate()
  const { setPageTitle, setBreadcrumbs } = useUiStore()
  const [, startTransition] = useTransition()
  const { data, isLoading, isError, refetch } = useTenantDashboard()
  const downloadReceiptMutation = useDownloadReceipt()

  useEffect(() => {
    setPageTitle('My Dashboard')
    setBreadcrumbs([{ label: 'Dashboard' }])
    return () => setBreadcrumbs([])
  }, [setPageTitle, setBreadcrumbs])

  const goTo = (path) => startTransition(() => navigate(path))

  if (isLoading) return <TenantSkeleton />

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

  const lease        = data?.lease          ?? null
  const nextPayment  = data?.next_payment   ?? null
  const balance      = data?.balance        ?? 0
  const maintenance  = data?.maintenance_summary ?? {}
  const payments     = data?.recent_payments ?? []
  const requests     = data?.maintenance_requests ?? []
  const notifs       = data?.notifications  ?? []

  const landlordPhone = lease?.landlord_phone

  return (
    <div className="space-y-6">
      {/* ── ROW 1 — Active Lease card ── */}
      {lease ? (
        <Card className="overflow-hidden border-2 border-primary/20 bg-gradient-to-r from-primary/5 to-transparent">
          <CardContent className="p-5">
            <div className="flex flex-col sm:flex-row gap-5">
              {/* Property image */}
              <div className="w-full sm:w-40 h-32 rounded-lg overflow-hidden bg-muted shrink-0">
                {lease.property_image ? (
                  <img src={lease.property_image} alt={lease.property_name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Building2 className="size-10 text-muted-foreground/40" />
                  </div>
                )}
              </div>

              {/* Lease details */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2 flex-wrap">
                  <div>
                    <h2 className="font-semibold text-base leading-tight">{lease.property_name}</h2>
                    <p className="text-sm text-muted-foreground mt-0.5">
                      Unit {lease.unit_number}
                      {lease.floor != null && ` · Floor ${lease.floor}`}
                      {lease.bedrooms != null && ` · ${lease.bedrooms}BR`}
                      {lease.bathrooms != null && ` / ${lease.bathrooms}BA`}
                    </p>
                  </div>
                  <StatusBadge status={lease.status} />
                </div>

                <p className="text-xs text-muted-foreground mt-2">
                  {formatDate(lease.start_date)} → {formatDate(lease.end_date)}
                </p>

                {landlordPhone && (
                  <a
                    href={`tel:${landlordPhone}`}
                    className="inline-flex items-center gap-1.5 text-xs text-primary hover:underline mt-1.5"
                  >
                    <Phone className="size-3" />
                    {lease.landlord_name} · {landlordPhone}
                  </a>
                )}
              </div>

              {/* Countdown */}
              {lease.start_date && lease.end_date && (
                <div className="shrink-0 flex justify-center sm:justify-end">
                  <LeaseCountdown
                    startDate={lease.start_date}
                    endDate={lease.end_date}
                    status={lease.status}
                  />
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="flex items-center justify-center h-32 text-muted-foreground text-sm">
            No active lease found.
          </CardContent>
        </Card>
      )}

      {/* ── ROW 2 — 3 StatCards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Next Payment"
          value={nextPayment ? formatCurrency(nextPayment.amount) : '—'}
          subtitle={nextPayment ? `Due ${formatDate(nextPayment.due_date)}` : 'No upcoming payment'}
          icon={CalendarDays}
          color="amber"
        />
        <StatCard
          title="Outstanding Balance"
          value={formatCurrency(balance)}
          subtitle="Total due"
          icon={DollarSign}
          color={balance > 0 ? 'red' : 'green'}
        />
        <StatCard
          title="Open Requests"
          value={maintenance.open_count ?? 0}
          subtitle="Maintenance requests"
          icon={Wrench}
          color="blue"
        />
      </div>

      {/* ── ROW 3 — Quick Actions ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Pay Rent',            icon: CreditCard, onClick: () => goTo('/payments/create') },
          { label: 'Submit Maintenance',  icon: Wrench,     onClick: () => goTo('/maintenance/create') },
          { label: 'View Documents',      icon: FileText,   onClick: () => goTo('/documents') },
          ...(landlordPhone
            ? [{ label: 'Contact Landlord', icon: Phone, onClick: () => window.location.assign(`tel:${landlordPhone}`) }]
            : [{ label: 'Notifications',    icon: Bell,  onClick: () => goTo('/notifications') }]
          ),
        ].map(({ label, icon: Icon, onClick }) => (
          <Card key={label} className="cursor-pointer hover:shadow-md transition-shadow" onClick={onClick}>
            <CardContent className="flex flex-col items-center justify-center gap-2 p-4">
              <div className="size-9 rounded-full bg-primary/10 flex items-center justify-center">
                <Icon className="size-4 text-primary" />
              </div>
              <span className="text-xs font-medium text-center">{label}</span>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* ── ROW 4 — Recent Payments table ── */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold">Recent Payments</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          {payments.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">No recent payments</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-muted-foreground">
                    <th className="text-left py-2 pr-4 font-medium">Period</th>
                    <th className="text-left py-2 pr-4 font-medium">Amount</th>
                    <th className="text-left py-2 pr-4 font-medium">Status</th>
                    <th className="text-left py-2 pr-4 font-medium">Paid Date</th>
                    <th className="text-right py-2 font-medium">Receipt</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.slice(0, 5).map((p) => (
                    <tr key={p.id} className="border-b border-border last:border-0">
                      <td className="py-2 pr-4">{formatMonthYear(p.month_year) || formatDate(p.due_date)}</td>
                      <td className="py-2 pr-4 font-medium">{formatCurrency(p.amount)}</td>
                      <td className="py-2 pr-4"><StatusBadge status={p.status} /></td>
                      <td className="py-2 pr-4 text-muted-foreground">{p.paid_date ? formatDate(p.paid_date) : '—'}</td>
                      <td className="py-2 text-right">
                        {p.status === 'paid' && (
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-7 w-7"
                            title="Download Receipt"
                            disabled={downloadReceiptMutation.isPending}
                            onClick={() => downloadReceiptMutation.mutate(p.id)}
                          >
                            <Download className="size-3.5" />
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* ── ROW 5 — My Maintenance Requests ── */}
      <Card>
        <CardHeader className="pb-3 flex flex-row items-center justify-between">
          <CardTitle className="text-sm font-semibold">My Maintenance Requests</CardTitle>
          <Button size="sm" variant="ghost" asChild className="h-7 text-xs">
            <Link to="/maintenance">View All</Link>
          </Button>
        </CardHeader>
        <CardContent className="space-y-2 pt-0">
          {requests.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">No maintenance requests</p>
          ) : (
            requests.slice(0, 5).map((r) => (
              <div key={r.id} className="flex items-center justify-between text-sm py-2 border-b border-border last:border-0">
                <div className="min-w-0 flex-1 mr-3">
                  <p className="font-medium leading-none truncate">{r.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5 capitalize">{r.category}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <StatusBadge status={r.priority} />
                  <StatusBadge status={r.status} />
                  <span className="text-xs text-muted-foreground hidden sm:inline">
                    {formatRelativeTime(r.created_at)}
                  </span>
                  <Link to={`/maintenance/${r.id}`} className="text-xs text-primary hover:underline">View</Link>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {/* ── ROW 6 — Notifications ── */}
      <Card>
        <CardHeader className="pb-3 flex flex-row items-center justify-between">
          <CardTitle className="text-sm font-semibold">Notifications</CardTitle>
          <Button size="sm" variant="ghost" asChild className="h-7 text-xs">
            <Link to="/notifications">View All</Link>
          </Button>
        </CardHeader>
        <CardContent className="space-y-2 pt-0">
          {notifs.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">No notifications</p>
          ) : (
            notifs.slice(0, 5).map((n) => (
              <div
                key={n.id}
                className="flex items-start gap-3 text-sm py-2 border-b border-border last:border-0"
              >
                <NotifIcon type={n.type} />
                <div className="flex-1 min-w-0">
                  <p className={`font-medium leading-none ${!n.read_at ? 'text-foreground' : 'text-muted-foreground'}`}>
                    {n.title}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5 truncate">
                    {truncateText(n.body ?? n.message, 60)}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-xs text-muted-foreground">{formatRelativeTime(n.created_at)}</span>
                  {!n.read_at && (
                    <span className="size-2 rounded-full bg-primary inline-block" aria-label="Unread" />
                  )}
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  )
}

