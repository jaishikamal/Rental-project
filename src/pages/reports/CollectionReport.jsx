import { useState } from 'react'
import { CreditCard, Clock, AlertTriangle, CheckCircle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import PageHeader from '@/components/common/PageHeader'
import StatCard from '@/components/common/StatCard'
import FilterBar from '@/components/common/FilterBar'
import DataTable from '@/components/common/DataTable'
import ExportButton from '@/components/common/ExportButton'
import PaymentStatusChart from '@/components/charts/PaymentStatusChart'
import { usePaymentCollectionReport, useExportReport } from '@/hooks/useReports'
import { formatCurrency, formatDate } from '@/utils/formatters'
import StatusBadge from '@/components/common/StatusBadge'
import usePageTitle from '@/hooks/usePageTitle'
import ROUTES from '@/config/routes'

const columns = [
  { key: 'tenant_name', label: 'Tenant', sortable: true },
  { key: 'property_name', label: 'Property', sortable: true },
  { key: 'unit_number', label: 'Unit', sortable: true },
  {
    key: 'amount_due',
    label: 'Amount Due',
    sortable: true,
    render: (val) => formatCurrency(val),
  },
  {
    key: 'amount_paid',
    label: 'Paid',
    sortable: true,
    render: (val) => formatCurrency(val),
  },
  {
    key: 'due_date',
    label: 'Due Date',
    sortable: true,
    render: (val) => formatDate(val),
  },
  {
    key: 'status',
    label: 'Status',
    render: (val) => <StatusBadge status={val} type="payment" />,
  },
]

export default function CollectionReport() {
  usePageTitle('Payment Collection Report')

  const [filters, setFilters] = useState({ date_from: '', date_to: '', status: '' })
  const { data, isLoading } = usePaymentCollectionReport(filters)
  const exportMutation = useExportReport()

  const report = data?.data ?? data ?? {}
  const summary = report.summary ?? {}
  const aging = report.aging ?? []
  const payments = report.payments ?? []
  const statusBreakdown = report.status_breakdown ?? []

  const handleFilterChange = (key, value) => setFilters((p) => ({ ...p, [key]: value }))
  const handleFilterReset = () => setFilters({ date_from: '', date_to: '', status: '' })

  const handleExport = (format) => {
    exportMutation.mutate({ type: 'collection', format, ...filters })
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payment Collection Report"
        subtitle="Track collection rates and aging receivables"
        breadcrumbs={[
          { label: 'Dashboard', href: '/' },
          { label: 'Reports', href: ROUTES.REPORTS.DASHBOARD },
          { label: 'Collection' },
        ]}
      />

      <div className="flex justify-end">
        <ExportButton
          isLoading={exportMutation.isPending}
          options={[
            { label: 'Export PDF', format: 'pdf', onClick: handleExport },
            { label: 'Export Excel', format: 'xlsx', onClick: handleExport },
            { label: 'Export CSV', format: 'csv', onClick: handleExport },
          ]}
        />
      </div>

      <FilterBar
        filters={[
          { key: 'date_from', label: 'From Date', type: 'date' },
          { key: 'date_to', label: 'To Date', type: 'date' },
          {
            key: 'status',
            label: 'Status',
            type: 'select',
            options: [
              { value: 'paid', label: 'Paid' },
              { value: 'pending', label: 'Pending' },
              { value: 'overdue', label: 'Overdue' },
              { value: 'partial', label: 'Partial' },
            ],
          },
        ]}
        values={filters}
        onChange={handleFilterChange}
        onReset={handleFilterReset}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Collection Rate"
          value={`${summary.collection_rate ?? 0}%`}
          icon={CheckCircle}
          color="green"
          isLoading={isLoading}
        />
        <StatCard
          title="Total Due"
          value={formatCurrency(summary.total_due ?? 0)}
          icon={CreditCard}
          color="blue"
          isLoading={isLoading}
        />
        <StatCard
          title="Total Collected"
          value={formatCurrency(summary.total_collected ?? 0)}
          icon={CheckCircle}
          color="green"
          isLoading={isLoading}
        />
        <StatCard
          title="Total Overdue"
          value={formatCurrency(summary.total_overdue ?? 0)}
          icon={AlertTriangle}
          color="red"
          isLoading={isLoading}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Payment Status Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <PaymentStatusChart data={statusBreakdown} isLoading={isLoading} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Aging Receivables</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-10 bg-muted rounded animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {aging.map((bucket) => (
                  <div key={bucket.label} className="flex items-center justify-between py-2 border-b last:border-0">
                    <div className="flex items-center gap-2">
                      <Clock className="size-4 text-muted-foreground" />
                      <span className="text-sm font-medium">{bucket.label}</span>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold">{formatCurrency(bucket.amount)}</p>
                      <p className="text-xs text-muted-foreground">{bucket.count} payments</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Payment Details</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={columns}
            data={payments}
            isLoading={isLoading}
            emptyMessage="No payment collection data available"
          />
        </CardContent>
      </Card>
    </div>
  )
}
