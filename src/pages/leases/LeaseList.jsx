import { useTransition, useMemo, useCallback, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import {
  Plus, Eye, Pencil, XCircle, RefreshCw, Download, Copy, Check,
} from 'lucide-react'
import { differenceInDays, parseISO } from 'date-fns'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Tooltip, TooltipContent, TooltipProvider, TooltipTrigger,
} from '@/components/ui/tooltip'
import PageHeader from '@/components/common/PageHeader'
import FilterBar from '@/components/common/FilterBar'
import DataTable from '@/components/common/DataTable'
import StatusBadge from '@/components/common/StatusBadge'
import { useLeases } from '@/hooks/useLeases'
import { useProperties } from '@/hooks/useProperties'
import { useUrlParams } from '@/hooks/useUrlParams'
import { usePermission } from '@/hooks/usePermission'
import { formatDate, formatCurrency, getInitials } from '@/utils/formatters'

// ── Tabs config ───────────────────────────────────────────────────────────────

const TABS = [
  { value: 'all',        label: 'All' },
  { value: 'active',     label: 'Active' },
  { value: 'expiring',   label: 'Expiring Soon' },
  { value: 'expired',    label: 'Expired' },
  { value: 'terminated', label: 'Terminated' },
]

// ── Copy button ───────────────────────────────────────────────────────────────

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false)
  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }, [text])

  return (
    <TooltipProvider delayDuration={300}>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="ghost" size="icon" className="size-6" onClick={handleCopy}>
            {copied ? <Check className="size-3 text-emerald-500" /> : <Copy className="size-3" />}
          </Button>
        </TooltipTrigger>
        <TooltipContent side="top" className="text-xs">
          {copied ? 'Copied!' : 'Copy'}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}

// ── Days remaining chip ───────────────────────────────────────────────────────

function DaysChip({ endDate }) {
  if (!endDate) return <span className="text-muted-foreground text-xs">—</span>
  const days = differenceInDays(parseISO(endDate), new Date())
  if (days < 0) {
    return <Badge variant="secondary" className="bg-slate-100 text-slate-600 text-xs">Expired</Badge>
  }
  if (days <= 30) {
    return <Badge variant="secondary" className="bg-red-100 text-red-700 text-xs">{days}d</Badge>
  }
  if (days <= 60) {
    return <Badge variant="secondary" className="bg-amber-100 text-amber-700 text-xs">{days}d</Badge>
  }
  return <Badge variant="secondary" className="bg-emerald-100 text-emerald-700 text-xs">{days}d</Badge>
}

// ── Columns ───────────────────────────────────────────────────────────────────

function buildColumns() {
  return [
    {
      key: 'lease_code',
      label: 'Lease Code',
      render: (row) => (
        <div className="flex items-center gap-1">
          <span className="font-mono text-xs">{row.lease_code ?? `#${row.id}`}</span>
          <CopyButton text={row.lease_code ?? String(row.id)} />
        </div>
      ),
    },
    {
      key: 'tenant',
      label: 'Tenant',
      render: (row) => {
        const t = row.tenant
        if (!t) return <span className="text-muted-foreground text-sm">—</span>
        const name = t.full_name ?? `${t.first_name ?? ''} ${t.last_name ?? ''}`
        return (
          <Link to={`/tenants/${t.id}`} className="flex items-center gap-2 hover:underline">
            <div className="size-7 rounded-full bg-primary/10 text-primary text-xs font-semibold flex items-center justify-center shrink-0">
              {t.profile_photo
                ? <img src={t.profile_photo} alt={name} className="size-full rounded-full object-cover" />
                : getInitials(name)}
            </div>
            <span className="text-sm font-medium">{name}</span>
          </Link>
        )
      },
    },
    {
      key: 'unit',
      label: 'Unit',
      render: (row) => {
        const u = row.unit
        if (!u) return <span className="text-muted-foreground text-sm">—</span>
        const pName = row.property?.title ?? u.property?.title ?? ''
        return (
          <Link to={`/units/${u.id}`} className="text-sm hover:underline">
            {pName && <span className="text-muted-foreground">{pName} · </span>}
            Unit {u.unit_number}
          </Link>
        )
      },
    },
    {
      key: 'start_date',
      label: 'Start',
      sortable: true,
      render: (r) => <span className="text-sm">{formatDate(r.start_date)}</span>,
    },
    {
      key: 'end_date',
      label: 'End',
      sortable: true,
      render: (r) => <span className="text-sm">{formatDate(r.end_date)}</span>,
    },
    {
      key: 'rent_amount',
      label: 'Rent',
      sortable: true,
      render: (r) => <span className="text-sm font-medium">{formatCurrency(r.rent_amount)}</span>,
    },
    {
      key: 'days_remaining',
      label: 'Remaining',
      render: (r) => <DaysChip endDate={r.end_date} />,
    },
    {
      key: 'status',
      label: 'Status',
      render: (r) => <StatusBadge status={r.status} />,
    },
  ]
}

// ── Main Component ────────────────────────────────────────────────────────────

export default function LeaseList() {
  const navigate = useNavigate()
  const [, startTransition] = useTransition()
  const { can } = usePermission()

  const { params, setParam, setParams, resetParams } = useUrlParams({
    page: '1',
    per_page: '15',
  })

  const [activeTab, setActiveTab] = useState('all')

  // Build query params based on active tab
  const queryParams = useMemo(() => {
    const p = { ...params }
    if (activeTab === 'active')     p.status = 'active'
    if (activeTab === 'expired')    p.status = 'expired'
    if (activeTab === 'terminated') p.status = 'terminated'
    if (activeTab === 'expiring')   { p.status = 'active'; p.expiring_in_days = '30' }
    return p
  }, [params, activeTab])

  const { data, isLoading, isError, refetch } = useLeases(queryParams)
  const { data: propertiesData }               = useProperties({ per_page: 100 })

  const leases     = data?.data ?? []
  const pagination = data?.meta ?? null
  const columns    = useMemo(() => buildColumns(), [])

  const propertyOptions = useMemo(
    () => (propertiesData?.data ?? []).map((p) => ({ value: String(p.id), label: p.title })),
    [propertiesData],
  )

  const FILTERS = useMemo(() => [
    { key: 'property_id', label: 'Property', type: 'select', options: propertyOptions },
    { key: 'tenant_id',   label: 'Tenant ID', type: 'input' },
  ], [propertyOptions])

  const goTo = useCallback(
    (path) => startTransition(() => navigate(path)),
    [navigate],
  )

  const handleTabChange = useCallback((tab) => {
    setActiveTab(tab)
    setParam('page', '1')
  }, [setParam])

  const rowActions = useMemo(
    () => [
      {
        label: 'View',
        icon: <Eye className="size-3.5" />,
        onClick: (r) => goTo(`/leases/${r.id}`),
      },
      {
        label: 'Edit',
        icon: <Pencil className="size-3.5" />,
        onClick: (r) => goTo(`/leases/${r.id}/edit`),
        show: () => can('leases-edit'),
      },
      {
        label: 'Terminate',
        icon: <XCircle className="size-3.5" />,
        onClick: (r) => goTo(`/leases/${r.id}?action=terminate`),
        show: (r) => can('leases-terminate') && r.status === 'active',
        variant: 'destructive',
      },
      {
        label: 'Renew',
        icon: <RefreshCw className="size-3.5" />,
        onClick: (r) => goTo(`/leases/${r.id}?action=renew`),
        show: (r) => can('leases-renew') && (r.status === 'active' || r.status === 'expiring'),
      },
    ],
    [goTo, can],
  )

  return (
    <div className="space-y-5">
      <PageHeader
        title="Leases"
        breadcrumbs={[{ label: 'Leases' }]}
        actions={[
          {
            label: 'Export',
            icon: <Download className="size-4 mr-1" />,
            onClick: () => {},
            variant: 'outline',
            permission: 'reports-view',
          },
          {
            label: 'Create Lease',
            icon: <Plus className="size-4 mr-1" />,
            onClick: () => goTo('/leases/create'),
            permission: 'leases-create',
          },
        ]}
      />

      {/* Status Tabs */}
      <Tabs value={activeTab} onValueChange={handleTabChange}>
        <TabsList>
          {TABS.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value}>
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {/* Filters */}
      <FilterBar
        filters={FILTERS}
        values={params}
        onChange={(key, val) => setParams({ [key]: val, page: '1' })}
        onReset={() => { resetParams(); setActiveTab('all') }}
      />

      {/* Table */}
      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-14 w-full rounded-lg" />
          ))}
        </div>
      ) : isError ? (
        <div className="flex flex-col items-center justify-center h-48 gap-3">
          <p className="text-sm text-muted-foreground">Failed to load leases.</p>
          <Button variant="outline" size="sm" onClick={() => refetch()}>Retry</Button>
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={leases}
          isLoading={isLoading}
          pagination={pagination}
          onPageChange={(p) => setParam('page', String(p))}
          onSort={(key, dir) => setParams({ sort: key, direction: dir })}
          rowActions={rowActions}
          emptyMessage="No leases found."
        />
      )}
    </div>
  )
}
