import { useTransition, useMemo, useCallback, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Plus, Eye, Pencil, Trash2, ShieldBan, ShieldCheck, Download, Loader2,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/dialog'
import PageHeader from '@/components/common/PageHeader'
import FilterBar from '@/components/common/FilterBar'
import DataTable from '@/components/common/DataTable'
import StatusBadge from '@/components/common/StatusBadge'
import {
  useTenants, useDeleteTenant, useBlacklistTenant, useVerifyTenant,
} from '@/hooks/useTenants'
import { useExportTenants } from '@/hooks/useExports'
import { useUrlParams } from '@/hooks/useUrlParams'
import { useConfirm } from '@/hooks/useConfirm'
import { usePermission } from '@/hooks/usePermission'
import { PAGE_SIZE_OPTIONS } from '@/utils/constants'
import { formatDate, getInitials } from '@/utils/formatters'

// ── Filters ───────────────────────────────────────────────────────────────────

const STATUS_OPTIONS = [
  { value: 'active',      label: 'Active' },
  { value: 'inactive',    label: 'Inactive' },
  { value: 'blacklisted', label: 'Blacklisted' },
]

const PER_PAGE_OPTIONS = PAGE_SIZE_OPTIONS.map((n) => ({ value: String(n), label: `${n} per page` }))

const FILTERS = [
  { key: 'search',   label: 'Search',   type: 'input' },
  { key: 'status',   label: 'Status',   type: 'select', options: STATUS_OPTIONS },
  { key: 'per_page', label: 'Per Page', type: 'select', options: PER_PAGE_OPTIONS },
]

// ── Avatar helpers ────────────────────────────────────────────────────────────

const STATUS_COLORS = {
  active:      'bg-emerald-100 text-emerald-700',
  inactive:    'bg-slate-100 text-slate-500',
  blacklisted: 'bg-red-100 text-red-700',
}

function AvatarCircle({ tenant }) {
  const color = STATUS_COLORS[tenant.status] ?? STATUS_COLORS.inactive
  if (tenant.profile_photo) {
    return (
      <img
        src={tenant.profile_photo}
        alt={tenant.full_name ?? `${tenant.first_name} ${tenant.last_name}`}
        className="size-10 rounded-full object-cover ring-2 ring-background"
      />
    )
  }
  const name = tenant.full_name ?? `${tenant.first_name ?? ''} ${tenant.last_name ?? ''}`
  return (
    <div className={`size-10 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 ${color}`}>
      {getInitials(name)}
    </div>
  )
}

// ── Blacklist Dialog ──────────────────────────────────────────────────────────

function BlacklistDialog({ open, onOpenChange, tenant, mutation }) {
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (reason.trim().length < 10) {
      setError('Reason must be at least 10 characters.')
      return
    }
    mutation.mutate(
      { id: tenant.id, data: { reason } },
      {
        onSuccess: () => {
          onOpenChange(false)
          setReason('')
          setError('')
        },
      },
    )
  }

  return (
    <Dialog open={open} onOpenChange={(v) => { onOpenChange(v); if (!v) { setReason(''); setError('') } }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Blacklist Tenant</DialogTitle>
          <DialogDescription>
            Are you sure you want to blacklist{' '}
            <span className="font-medium text-foreground">
              {tenant?.full_name ?? `${tenant?.first_name} ${tenant?.last_name}`}
            </span>
            ? This action can be reversed later.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="blacklist-reason">Reason *</Label>
            <Textarea
              id="blacklist-reason"
              value={reason}
              onChange={(e) => { setReason(e.target.value); setError('') }}
              placeholder="Explain why this tenant is being blacklisted…"
              rows={4}
            />
            {error && <p className="text-xs text-destructive">{error}</p>}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="destructive" disabled={mutation.isPending}>
              {mutation.isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
              Blacklist
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

// ── Columns ───────────────────────────────────────────────────────────────────

function buildColumns() {
  return [
    {
      key: 'avatar',
      label: '',
      render: (row) => <AvatarCircle tenant={row} />,
    },
    {
      key: 'name',
      label: 'Name',
      sortable: true,
      render: (row) => (
        <span className="font-medium">
          {row.full_name ?? `${row.first_name} ${row.last_name}`}
        </span>
      ),
    },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'phone', label: 'Phone' },
    {
      key: 'national_id',
      label: 'National ID',
      render: (row) => (
        <span className="text-xs font-mono">{row.national_id || '—'}</span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'current_lease',
      label: 'Current Lease',
      render: (row) => {
        if (row.active_lease) {
          const unit = row.active_lease.unit
          const property = row.active_lease.property ?? unit?.property
          return (
            <span className="text-sm">
              {unit?.unit_number ? `Unit ${unit.unit_number}` : '—'}
              {property?.title && (
                <span className="text-muted-foreground"> · {property.title}</span>
              )}
            </span>
          )
        }
        return <span className="text-muted-foreground text-sm">—</span>
      },
    },
  ]
}

// ── Main Component ────────────────────────────────────────────────────────────

export default function TenantList() {
  const navigate = useNavigate()
  const [, startTransition] = useTransition()
  const { can } = usePermission()
  const confirm = useConfirm()

  const { params, setParam, setParams, resetParams } = useUrlParams({
    page: '1',
    per_page: '15',
  })

  const { data, isLoading, isError, refetch } = useTenants(params)
  const deleteMutation    = useDeleteTenant()
  const blacklistMutation = useBlacklistTenant()
  const verifyMutation    = useVerifyTenant()
  const exportMutation    = useExportTenants()

  const [blacklistTarget, setBlacklistTarget] = useState(null)

  const tenants    = data?.data ?? []
  const pagination = data?.meta ?? null
  const columns    = useMemo(() => buildColumns(), [])

  const goTo = useCallback(
    (path) => startTransition(() => navigate(path)),
    [navigate],
  )

  const handleDelete = useCallback(
    async (tenant) => {
      const name = tenant.full_name ?? `${tenant.first_name} ${tenant.last_name}`
      const ok = await confirm({
        title: `Delete "${name}"?`,
        description: 'This will permanently remove the tenant and their records.',
        confirmLabel: 'Delete',
        variant: 'destructive',
      })
      if (ok) deleteMutation.mutate(tenant.id)
    },
    [confirm, deleteMutation],
  )

  const handleVerify = useCallback(
    (tenant) => verifyMutation.mutate(tenant.id),
    [verifyMutation],
  )

  const rowActions = useMemo(
    () => [
      {
        label: 'View',
        icon: <Eye className="size-3.5" />,
        onClick: (r) => goTo(`/tenants/${r.id}`),
      },
      {
        label: 'Edit',
        icon: <Pencil className="size-3.5" />,
        onClick: (r) => goTo(`/tenants/${r.id}/edit`),
        show: () => can('tenants-edit'),
      },
      {
        label: 'Blacklist',
        icon: <ShieldBan className="size-3.5" />,
        onClick: (r) => setBlacklistTarget(r),
        show: (r) => can('tenants-edit') && r.status !== 'blacklisted',
        variant: 'destructive',
      },
      {
        label: 'Verify',
        icon: <ShieldCheck className="size-3.5" />,
        onClick: (r) => handleVerify(r),
        show: (r) => can('tenants-edit') && !r.is_verified,
      },
      {
        label: 'Delete',
        icon: <Trash2 className="size-3.5" />,
        onClick: (r) => handleDelete(r),
        variant: 'destructive',
        show: () => can('tenants-delete'),
      },
    ],
    [goTo, handleDelete, handleVerify, can],
  )

  return (
    <div className="space-y-5">
      <PageHeader
        title="Tenants"
        breadcrumbs={[{ label: 'Tenants' }]}
        actions={[
          {
            label: 'Export CSV',
            icon: <Download className="size-4 mr-1" />,
            onClick: () => exportMutation.mutate(params),
            permission: 'reports-view',
            variant: 'outline',
          },
          {
            label: 'Add Tenant',
            icon: <Plus className="size-4 mr-1" />,
            onClick: () => goTo('/tenants/create'),
            permission: 'tenants-create',
          },
        ]}
      />

      <FilterBar
        filters={FILTERS}
        values={params}
        onChange={(key, val) => setParams({ [key]: val, page: '1' })}
        onReset={() => resetParams()}
      />

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-14 w-full rounded-lg" />
          ))}
        </div>
      ) : isError ? (
        <div className="flex flex-col items-center justify-center h-48 gap-3">
          <p className="text-sm text-muted-foreground">Failed to load tenants.</p>
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            Retry
          </Button>
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={tenants}
          isLoading={isLoading}
          pagination={pagination}
          onPageChange={(p) => setParam('page', String(p))}
          onSort={(key, dir) => setParams({ sort: key, direction: dir })}
          rowActions={rowActions}
          emptyMessage="No tenants found."
        />
      )}

      {/* Blacklist Dialog */}
      <BlacklistDialog
        open={!!blacklistTarget}
        onOpenChange={(v) => { if (!v) setBlacklistTarget(null) }}
        tenant={blacklistTarget}
        mutation={blacklistMutation}
      />
    </div>
  )
}
