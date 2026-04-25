import { useTransition, useMemo, useCallback, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Plus, Eye, Trash2, RefreshCw, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import PageHeader from '@/components/common/PageHeader'
import FilterBar from '@/components/common/FilterBar'
import DataTable from '@/components/common/DataTable'
import StatusBadge from '@/components/common/StatusBadge'
import { usePayments, useDeletePayment, useGenerateMonthlyPayments } from '@/hooks/usePayments'
import { useUrlParams } from '@/hooks/useUrlParams'
import { usePermission } from '@/hooks/usePermission'
import { useConfirm } from '@/hooks/useConfirm'
import { formatCurrency, formatDate } from '@/utils/formatters'
import { PAYMENT_TYPES } from '@/utils/constants'
import usePageTitle from '@/hooks/usePageTitle'

const TABS = [
  { value: 'all',       label: 'All' },
  { value: 'pending',   label: 'Pending' },
  { value: 'overdue',   label: 'Overdue' },
  { value: 'partial',   label: 'Partial' },
  { value: 'paid',      label: 'Paid' },
  { value: 'cancelled', label: 'Cancelled' },
]

function buildColumns() {
  return [
    {
      key: 'id',
      label: 'Reference',
      render: (row) => (
        <span className="font-mono text-xs text-muted-foreground">
          {row.payment_code ?? ('PMT-' + String(row.id).padStart(5, '0'))}
        </span>
      ),
    },
    {
      key: 'tenant',
      label: 'Tenant',
      render: (row) => {
        const tenant = row.lease?.tenant ?? row.tenant
        if (!tenant) return <span className="text-muted-foreground text-sm">-</span>
        const name = tenant.full_name ?? ((tenant.first_name ?? '') + ' ' + (tenant.last_name ?? '')).trim()
        return (
          <Link to={'/tenants/' + tenant.id} className="text-sm font-medium hover:underline">
            {name || '-'}
          </Link>
        )
      },
    },
    {
      key: 'lease',
      label: 'Lease',
      render: (row) => {
        const lease = row.lease
        if (!lease) return <span className="text-muted-foreground text-sm">-</span>
        return (
          <Link to={'/leases/' + lease.id} className="font-mono text-xs hover:underline">
            {lease.lease_code ?? ('#' + lease.id)}
          </Link>
        )
      },
    },
    {
      key: 'payment_type',
      label: 'Type',
      render: (row) => {
        const found = PAYMENT_TYPES.find((t) => t.value === row.payment_type)
        return <span className="text-sm capitalize">{found ? found.label : (row.payment_type ?? '-')}</span>
      },
    },
    {
      key: 'amount',
      label: 'Amount',
      sortable: true,
      render: (row) => <span className="text-sm font-semibold">{formatCurrency(row.amount)}</span>,
    },
    {
      key: 'due_date',
      label: 'Due Date',
      sortable: true,
      render: (row) => <span className="text-sm">{formatDate(row.due_date)}</span>,
    },
    {
      key: 'paid_date',
      label: 'Paid Date',
      render: (row) =>
        row.paid_date
          ? <span className="text-sm text-emerald-600">{formatDate(row.paid_date)}</span>
          : <span className="text-muted-foreground text-xs">-</span>,
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
  ]
}

const FILTERS = [
  {
    key: 'payment_type',
    label: 'Type',
    type: 'select',
    options: [{ value: '', label: 'All Types' }, ...PAYMENT_TYPES],
  },
]

export default function PaymentList() {
  usePageTitle('Payments')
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

  const { data, isLoading, isError, refetch } = usePayments(queryParams)
  const deletePayment   = useDeletePayment()
  const generateMonthly = useGenerateMonthlyPayments()

  const payments   = data?.data ?? []
  const pagination = data?.meta ?? null
  const columns    = useMemo(() => buildColumns(), [])

  const goTo = useCallback((path) => startTransition(() => navigate(path)), [navigate])

  const handleTabChange = useCallback((tab) => {
    setActiveTab(tab)
    setParam('page', '1')
  }, [setParam])

  const handleDelete = useCallback(async (row) => {
    const ok = await confirm({
      title: 'Delete payment?',
      description: 'This action cannot be undone. The payment record will be permanently removed.',
      confirmLabel: 'Delete',
      variant: 'destructive',
    })
    if (ok) deletePayment.mutate(row.id)
  }, [confirm, deletePayment])

  const rowActions = useMemo(
    () => [
      {
        label: 'View',
        icon: <Eye className="size-3.5" />,
        onClick: (r) => goTo('/payments/' + r.id),
      },
      {
        label: 'Delete',
        icon: <Trash2 className="size-3.5" />,
        onClick: handleDelete,
        show: () => can('payments-delete'),
        variant: 'destructive',
      },
    ],
    [goTo, can, handleDelete],
  )

  return (
    <div className="space-y-5">
      <PageHeader
        title="Payments"
        breadcrumbs={[{ label: 'Payments' }]}
        actions={[
          {
            label: 'Generate Monthly',
            icon: <RefreshCw className="size-4 mr-1" />,
            onClick: () => generateMonthly.mutate(),
            variant: 'outline',
            permission: 'payments-create',
          },
          {
            label: 'Record Payment',
            icon: <Plus className="size-4 mr-1" />,
            onClick: () => goTo('/payments/create'),
            permission: 'payments-create',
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
          <p className="text-sm text-muted-foreground">Failed to load payments.</p>
          <Button variant="outline" size="sm" onClick={() => refetch()}>Retry</Button>
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={payments}
          isLoading={isLoading}
          pagination={pagination}
          onPageChange={(p) => setParam('page', String(p))}
          onSort={(key, dir) => setParams({ sort: key, direction: dir })}
          rowActions={rowActions}
          emptyMessage="No payments found."
        />
      )}
    </div>
  )
}
