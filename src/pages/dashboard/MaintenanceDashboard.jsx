import { useEffect, useTransition, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import {
  Wrench, Clock, Loader2, CheckCircle,
  AlertCircle, RefreshCw, Play,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Alert, AlertDescription } from '@/components/ui/alert'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import useUiStore from '@/store/uiStore'
import { useMaintenanceDashboard } from '@/hooks/useDashboard'
import { useUpdateMaintenanceStatus, useCompleteMaintenance } from '@/hooks/useMaintenance'
import StatCard from '@/components/common/StatCard'
import StatusBadge from '@/components/common/StatusBadge'
import DataTable from '@/components/common/DataTable'
import CompleteMaintenanceForm from '@/components/forms/CompleteMaintenanceForm'
import { formatDate } from '@/utils/formatters'

// ── Skeleton ──────────────────────────────────────────────────────────────────
function MaintenanceSkeleton() {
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
      <Skeleton className="h-72 w-full rounded-lg" />
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-20 w-full rounded-lg" />
        ))}
      </div>
    </div>
  )
}

// ── Priority border colours ───────────────────────────────────────────────────
const PRIORITY_BORDER = {
  urgent:   'border-l-red-500',
  high:     'border-l-orange-500',
  medium:   'border-l-amber-400',
  low:      'border-l-slate-300',
}

// ── Complete Dialog ───────────────────────────────────────────────────────────
function CompleteDialog({ requestId, open, onClose }) {
  const completeMutation = useCompleteMaintenance()

  const handleSubmit = (data) => {
    completeMutation.mutate({ id: requestId, data }, { onSuccess: onClose })
  }

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) onClose() }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Complete Maintenance Request</DialogTitle>
        </DialogHeader>
        <CompleteMaintenanceForm
          onSubmit={handleSubmit}
          isLoading={completeMutation.isPending}
        />
      </DialogContent>
    </Dialog>
  )
}

// ── Main component ────────────────────────────────────────────────────────────
export default function MaintenanceDashboard() {
  const navigate   = useNavigate()
  const { setPageTitle, setBreadcrumbs } = useUiStore()
  const [, startTransition] = useTransition()
  const [completeId, setCompleteId] = useState(null)

  const { data, isLoading, isError, refetch } = useMaintenanceDashboard()
  const updateStatusMutation = useUpdateMaintenanceStatus()

  useEffect(() => {
    setPageTitle('My Work Dashboard')
    setBreadcrumbs([{ label: 'Dashboard' }])
    return () => setBreadcrumbs([])
  }, [setPageTitle, setBreadcrumbs])

  const goTo = (path) => startTransition(() => navigate(path))

  const handleStart = (row) => {
    updateStatusMutation.mutate({ id: row.id, data: { status: 'in_progress' } })
  }

  if (isLoading) return <MaintenanceSkeleton />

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

  const s            = data?.summary   ?? {}
  const assigned     = data?.assigned_requests ?? []
  const urgent       = data?.urgent_requests   ?? []

  // ── Table columns ────────────────────────────────────────────────────────
  const columns = [
    {
      key: 'priority',
      label: 'Priority',
      render: (r) => <StatusBadge status={r.priority} />,
      width: 90,
    },
    {
      key: 'title',
      label: 'Title',
      render: (r) => (
        <div>
          <p className="font-medium leading-none">{r.title}</p>
          {r.unit && <p className="text-xs text-muted-foreground mt-0.5">{r.unit}</p>}
        </div>
      ),
    },
    {
      key: 'location',
      label: 'Property / Unit',
      render: (r) => (
        <div className="text-xs text-muted-foreground">
          <p>{r.property_name ?? '—'}</p>
          <p>{r.unit_number ?? r.unit ?? '—'}</p>
        </div>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (r) => <StatusBadge status={r.status} />,
      width: 110,
    },
    {
      key: 'scheduled_date',
      label: 'Scheduled',
      render: (r) => r.scheduled_date ? formatDate(r.scheduled_date) : <span className="text-muted-foreground text-xs">—</span>,
      width: 110,
    },
  ]

  const rowActions = [
    {
      label: 'Start',
      icon: Play,
      show: (r) => r.status === 'pending' || r.status === 'assigned',
      onClick: handleStart,
    },
    {
      label: 'Mark Complete',
      icon: CheckCircle,
      show: (r) => r.status === 'in_progress',
      onClick: (r) => setCompleteId(r.id),
    },
    {
      label: 'View Details',
      onClick: (r) => goTo(`/maintenance/${r.id}`),
    },
  ]

  return (
    <div className="space-y-6">
      {/* ── ROW 1 — Summary StatCards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Assigned to Me"
          value={s.assigned_to_me ?? 0}
          icon={Wrench}
          color="blue"
        />
        <StatCard
          title="Pending"
          value={s.pending ?? 0}
          icon={Clock}
          color="amber"
        />
        <StatCard
          title="In Progress"
          value={s.in_progress ?? 0}
          icon={Loader2}
          color="purple"
        />
        <StatCard
          title="Completed Today"
          value={s.completed_today ?? 0}
          icon={CheckCircle}
          color="green"
        />
      </div>

      {/* ── ROW 2 — Assigned requests DataTable ── */}
      <Card>
        <CardHeader className="pb-3 flex flex-row items-center justify-between">
          <CardTitle className="text-sm font-semibold">My Assigned Requests</CardTitle>
          <Button size="sm" variant="ghost" asChild className="h-7 text-xs">
            <Link to="/maintenance">View All</Link>
          </Button>
        </CardHeader>
        <CardContent className="pt-0">
          <DataTable
            columns={columns}
            data={assigned}
            rowActions={rowActions}
            emptyMessage="No assigned requests"
          />
        </CardContent>
      </Card>

      {/* ── ROW 3 — Urgent & High Priority list ── */}
      {urgent.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold mb-3 text-muted-foreground uppercase tracking-wide">
            Urgent &amp; High Priority
          </h2>
          <div className="space-y-3">
            {urgent.map((r) => (
              <Card
                key={r.id}
                className={`border-l-4 ${PRIORITY_BORDER[r.priority] ?? PRIORITY_BORDER.medium}`}
              >
                <CardContent className="p-4 flex items-center justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-medium text-sm leading-none">{r.title}</p>
                      <StatusBadge status={r.priority} />
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {r.unit_number ?? r.unit ?? '—'}
                      {r.property_name && ` · ${r.property_name}`}
                    </p>
                    {r.tenant_name && (
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Tenant: {r.tenant_name}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Reported {formatDate(r.created_at)}
                    </p>
                  </div>
                  <Button size="sm" variant="outline" asChild className="shrink-0">
                    <Link to={`/maintenance/${r.id}`}>View</Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Complete maintenance dialog */}
      {completeId && (
        <CompleteDialog
          requestId={completeId}
          open={!!completeId}
          onClose={() => setCompleteId(null)}
        />
      )}
    </div>
  )
}

