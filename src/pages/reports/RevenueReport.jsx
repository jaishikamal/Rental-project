import { useState } from 'react'
import { DollarSign, TrendingUp, TrendingDown, Target } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import PageHeader from '@/components/common/PageHeader'
import StatCard from '@/components/common/StatCard'
import FilterBar from '@/components/common/FilterBar'
import DataTable from '@/components/common/DataTable'
import ExportButton from '@/components/common/ExportButton'
import RevenueChart from '@/components/charts/RevenueChart'
import PaymentStatusChart from '@/components/charts/PaymentStatusChart'
import { useRevenueReport, useExportReport } from '@/hooks/useReports'
import { formatCurrency } from '@/utils/formatters'
import usePageTitle from '@/hooks/usePageTitle'
import ROUTES from '@/config/routes'

const columns = [
  { key: 'property_name', label: 'Property', sortable: true },
  {
    key: 'total_revenue',
    label: 'Total Revenue',
    sortable: true,
    render: (val) => formatCurrency(val),
  },
  {
    key: 'collected',
    label: 'Collected',
    sortable: true,
    render: (val) => formatCurrency(val),
  },
  {
    key: 'pending',
    label: 'Pending',
    sortable: true,
    render: (val) => <span className="text-amber-600">{formatCurrency(val)}</span>,
  },
  {
    key: 'overdue',
    label: 'Overdue',
    sortable: true,
    render: (val) => <span className="text-red-600">{formatCurrency(val)}</span>,
  },
  {
    key: 'collection_rate',
    label: 'Collection Rate',
    sortable: true,
    render: (val) => `${val}%`,
  },
]

export default function RevenueReport() {
  usePageTitle('Revenue Report')

  const [filters, setFilters] = useState({ date_from: '', date_to: '', property_id: '' })
  const { data, isLoading } = useRevenueReport(filters)
  const exportMutation = useExportReport()

  const report = data?.data ?? data ?? {}
  const summary = report.summary ?? {}
  const trend = report.trend ?? []
  const paymentBreakdown = report.payment_breakdown ?? []
  const properties = report.properties ?? []

  const handleFilterChange = (key, value) => setFilters((p) => ({ ...p, [key]: value }))
  const handleFilterReset = () => setFilters({ date_from: '', date_to: '', property_id: '' })

  const handleExport = (format) => {
    exportMutation.mutate({ type: 'revenue', format, ...filters })
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Revenue Report"
        subtitle="Income analytics and collection tracking"
        breadcrumbs={[
          { label: 'Dashboard', href: '/' },
          { label: 'Reports', href: ROUTES.REPORTS.DASHBOARD },
          { label: 'Revenue' },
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
        ]}
        values={filters}
        onChange={handleFilterChange}
        onReset={handleFilterReset}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Revenue"
          value={formatCurrency(summary.total_revenue ?? 0)}
          icon={DollarSign}
          color="green"
          isLoading={isLoading}
        />
        <StatCard
          title="Collected"
          value={formatCurrency(summary.collected ?? 0)}
          icon={TrendingUp}
          color="blue"
          isLoading={isLoading}
        />
        <StatCard
          title="Pending"
          value={formatCurrency(summary.pending ?? 0)}
          icon={Target}
          color="amber"
          isLoading={isLoading}
        />
        <StatCard
          title="Overdue"
          value={formatCurrency(summary.overdue ?? 0)}
          icon={TrendingDown}
          color="red"
          isLoading={isLoading}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Revenue Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <RevenueChart data={trend} isLoading={isLoading} height={320} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Payment Status</CardTitle>
          </CardHeader>
          <CardContent>
            <PaymentStatusChart data={paymentBreakdown} isLoading={isLoading} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Revenue by Property</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={columns}
            data={properties}
            isLoading={isLoading}
            emptyMessage="No revenue data available"
          />
        </CardContent>
      </Card>
    </div>
  )
}
