import { useTransition, useMemo, useCallback, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Plus, Eye, Pencil, Trash2, AlertCircle } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import PageHeader from '@/components/common/PageHeader'
import FilterBar from '@/components/common/FilterBar'
import DataTable from '@/components/common/DataTable'
import StatusBadge from '@/components/common/StatusBadge'
import { useMaintenanceRequests, useDeleteMaintenanceRequest } from '@/hooks/useMaintenance'
import { useUrlParams } from '@/hooks/useUrlParams'
import { usePermission } from '@/hooks/usePermission'
import { useConfirm } from '@/hooks/useConfirm'
import { formatDate, truncateText } from '@/utils/formatters'
import { MAINTENANCE_CATEGORIES, MAINTENANCE_PRIORITIES } from '@/utils/constants'
import usePageTitle from '@/hooks/usePageTitle'

const TABS = [
  { value: 'all',         label: 'All' },
  { value: 'pending',     label: 'Pending' },
  { value: 'assigned',    label: 'Assigned' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed',   label: 'Completed' },
  { value: 'cancelled',   label: 'Cancelled' },
]

const PRIORITY_STYLES = {
  low:    'bg-blue-100 text-blue-700',
  medium: 'bg-amber-100 text-amber-700',
  high:   'bg-orange-100 text-orange-700',
  urgent: 'bg-red-100 text-red-700',
}

function PriorityBadge({ priority }) {
  const found = MAINTENANCE_PRIORITIES.find((p) => p.value === priority)
  const cls   = PRIORITY_STYLES[priority] ?? 'bg-muted text-muted-foreground'
  return (
    <Badge variant="secondary" className={'text-xs ' + cls}>
      {found ? found.label : (priority ?? '-')}
    </Badge>
  )
}

function buildColumns() {
  return [
    {
      key: 'id',
      label: '#',
      render: (row) => (
        <span className="font-mono text-xs text-muted-foreground">
          {'MNT-' + String(row.id).padStart(4, '0')}
        </span>
      ),
    },
    {
      key: 'title',
      label: 'Title',
      render: (row) => (
        <div>
          <p className="text-sm font-medium">{row.title ?? 'Untitled'}</p>
          {row.description && (
            <p className="text-xs text-muted-foreground mt-0.5">
              {truncateText(row.description, 60)}
            </p>
          )}
        </div>
      ),
    },
    {
      key: 'unit',
      label: 'Property / Unit',
      render: (row) => {
        const unit     = row.unit
        const property = row.property ?? unit?.property
        if (!unit && !property) return <span className="text-muted-foreground text-sm">-</span>
        return (
          <div className="text-sm">
            {property && (
              <Link to={'/properties/' + property.id} className="font-medium hover:underline">
                {property.title ?? property.name}
              </Link>
            )}
            {unit && (
              <p className="text-xs text-muted-foreground">{'Unit ' + unit.unit_number}</p>
            )}
          </div>
        )
      },
    },
    {
      key: 'tenant',
      label: 'Tenant',
      render: (row) => {
        const tenant = row.tenant
        if (!tenant) return <span className="text-muted-foreground text-sm">-</span>
        const name = tenant.full_name ?? ((tenant.first_name ?? '') + ' ' + (tenant.last_name ?? '')).trim()
        return (
          <Link to={'/tenants/' + tenant.id} className="text-sm hover:underline">
            {name || '-'}
          </Link>
        )
      },
    },
    {
      key: 'category',
      label: 'Category',
      render: (row) => {
        const found = MAINTENANCE_CATEGORIES.find((c) => c.value === row.category)
        return <span className="text-sm">{found ? found.label : (row.category ?? '-')}</span>
      },
    },
    {
      key: 'priority',
      label: 'Priority',
      render: (row) => <PriorityBadge priority={row.priority} />,
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'created_at',
      label: 'Reported',
      sortable: true,
      render: (row) => <span className="text-sm">{formatDate(row.created_at)}</span>,
    },
  ]
}

const FILTERS = [
  {
    key: 'category',
    label: 'Category',
    type: 'select',
    options: [{ value: '', label: 'All Categories' }, ...MAINTENANCE_CATEGORIES],
  },
  {
    key: 'priority',
    label: 'Priority',
    type: 'select',
    options: [
      { value: '', label: 'All Priorities' },
      ...MAINTENANCE_PRIORITIES.map((p) => ({ value: p.value, label: p.label })),
    ],
  },
]

export default function MaintenanceList() {
  usePageTitle('Maintenance')
  const navigate = useNavigate()
  const [, startTransition] = useTransition()
  const { can } = usePermission()
  const confirm = useConfirm()
  const [activeTab, setActiveTab] = useState('all')

  const { params, setParam, setParams, resetParams } = useUrlParams({
    page: '1',
    per_page: '15',
  })

  const queryParams = useMemo(() => {
    const p = { ...params }
    if (activeTab !== 'all') p.status = activeTab
    return p
  }, [params, activeTab])

  const { data, isLoading, isError, refetch } = useMaintenanceRequests(queryParams)
  const deleteRequest = useDeleteMaintenanceRequest()

  const requests   = data?.data ?? []
  const pagination = data?.meta ?? null
  const columns    = useMemo(() => buildColumns(), [])

  const goTo = useCallback((path) => startTransition(() => navigate(path)), [navigate])

  const handleTabChange = useCallback((tab) => {
    setActiveTab(tab)
    setParam('page', '1')
  }, [setParam])

  const handleDelete = useCallback(async (row) => {
    const ok = await confirm({
      title: 'Delete maintenance request?',
      description: 'This action cannot be undone.',
      confirmLabel: 'Delete',
      variant: 'destructive',
    })
    if (ok) deleteRequest.mutate(row.id)
  }, [confirm, deleteRequest])

  const rowActions = useMemo(
    () => [
      {
        label: 'View',
        icon: <Eye className="size-3.5" />,
        onClick: (r) => goTo('/maintenance/' + r.id),
      },
      {
        label: 'Edit',
        icon: <Pencil className="size-3.5" />,
        onClick: (r) => goTo('/maintenance/' + r.id + '/edit'),
        show: () => can('maintenance-edit'),
      },
      {
        label: 'Delete',
        icon: <Trash2 className="size-3.5" />,
        onClick: handleDelete,
        show: () => can('maintenance-delete'),
        variant: 'destructive',
      },
    ],
    [goTo, can, handleDelete],
  )

  return (
    <div className="space-y-5">
      <PageHeader
        title="Maintenance Requests"
        breadcrumbs={[{ label: 'Maintenance' }]}
        actions={[
          {
            label: 'New Request',
            icon: <Plus className="size-4 mr-1" />,
            onClick: () => goTo('/maintenance/create'),
            permission: 'maintenance-create',
          },
        ]}
      />

      <Tabs value={activeTab} onValueChange={handleTabChange}>
        <TabsList>
          {TABS.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value}>
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <FilterBar
        filters={FILTERS}
        values={params}
        onChange={(key, val) => setParams({ [key]: val, page: '1' })}
        onReset={() => { resetParams(); setActiveTab('all') }}
      />

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-14 w-full rounded-lg" />
          ))}
        </div>
      ) : isError ? (
        <div className="flex flex-col items-center justify-center h-48 gap-3">
          <AlertCircle className="size-8 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">Failed to load maintenance requests.</p>
          <Button variant="outline" size="sm" onClick={() => refetch()}>Retry</Button>
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={requests}
          isLoading={isLoading}
          pagination={pagination}
          onPageChange={(p) => setParam('page', String(p))}
          onSort={(key, dir) => setParams({ sort: key, direction: dir })}
          rowActions={rowActions}
          emptyMessage="No maintenance requests found."
        />
      )}
    </div>
  )
}
