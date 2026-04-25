import { useState } from 'react'
import { Wrench, Clock, DollarSign, AlertTriangle, CheckCircle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import PageHeader from '@/components/common/PageHeader'
import StatCard from '@/components/common/StatCard'
import FilterBar from '@/components/common/FilterBar'
import DataTable from '@/components/common/DataTable'
import ExportButton from '@/components/common/ExportButton'
import MaintenanceCategoryChart from '@/components/charts/MaintenanceCategoryChart'
import StatusBadge from '@/components/common/StatusBadge'
import { useMaintenanceReport, useExportReport } from '@/hooks/useReports'
import { formatCurrency, formatDate } from '@/utils/formatters'
import { MAINTENANCE_CATEGORIES, MAINTENANCE_PRIORITIES } from '@/utils/constants'
import usePageTitle from '@/hooks/usePageTitle'
import ROUTES from '@/config/routes'

const columns = [
  { key: 'title', label: 'Request', sortable: true },
  { key: 'property_name', label: 'Property', sortable: true },
  { key: 'unit_number', label: 'Unit' },
  {
    key: 'category',
    label: 'Category',
    sortable: true,
    render: (val) => <span className="capitalize">{String(val).replace(/_/g, ' ')}</span>,
  },
  {
    key: 'priority',
    label: 'Priority',
    render: (val) => <StatusBadge status={val} type="priority" />,
  },
  {
    key: 'status',
    label: 'Status',
    render: (val) => <StatusBadge status={val} type="maintenance" />,
  },
  {
    key: 'cost',
    label: 'Cost',
    sortable: true,
    render: (val) => formatCurrency(val ?? 0),
  },
  {
    key: 'created_at',
    label: 'Date',
    sortable: true,
    render: (val) => formatDate(val),
  },
]

export default function MaintenanceReport() {
  usePageTitle('Maintenance Report')

  const [filters, setFilters] = useState({
    date_from: '',
    date_to: '',
    category: '',
    priority: '',
  })
  const { data, isLoading } = useMaintenanceReport(filters)
  const exportMutation = useExportReport()

  const report = data?.data ?? data ?? {}
  const summary = report.summary ?? {}
  const categoryBreakdown = report.category_breakdown ?? []
  const requests = report.requests ?? []

  const handleFilterChange = (key, value) => setFilters((p) => ({ ...p, [key]: value }))
  const handleFilterReset = () =>
    setFilters({ date_from: '', date_to: '', category: '', priority: '' })

  const handleExport = (format) => {
    exportMutation.mutate({ type: 'maintenance', format, ...filters })
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Maintenance Report"
        subtitle="Maintenance activity, resolution times, and cost analysis"
        breadcrumbs={[
          { label: 'Dashboard', href: '/' },
          { label: 'Reports', href: ROUTES.REPORTS.DASHBOARD },
          { label: 'Maintenance' },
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
            key: 'category',
            label: 'Category',
            type: 'select',
            options: MAINTENANCE_CATEGORIES.map((c) => ({
              value: c.value,
              label: c.label,
            })),
          },
          {
            key: 'priority',
            label: 'Priority',
            type: 'select',
            options: MAINTENANCE_PRIORITIES.map((p) => ({
              value: p.value,
              label: p.label,
            })),
          },
        ]}
        values={filters}
        onChange={handleFilterChange}
        onReset={handleFilterReset}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          title="Total Requests"
          value={summary.total_requests ?? 0}
          icon={Wrench}
          color="blue"
          isLoading={isLoading}
        />
        <StatCard
          title="Open"
          value={summary.open ?? 0}
          icon={AlertTriangle}
          color="amber"
          isLoading={isLoading}
        />
        <StatCard
          title="Completed"
          value={summary.completed ?? 0}
          icon={CheckCircle}
          color="green"
          isLoading={isLoading}
        />
        <StatCard
          title="Avg Resolution"
          value={`${summary.avg_resolution_days ?? 0} days`}
          icon={Clock}
          color="purple"
          isLoading={isLoading}
        />
        <StatCard
          title="Total Cost"
          value={formatCurrency(summary.total_cost ?? 0)}
          icon={DollarSign}
          color="red"
          isLoading={isLoading}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Requests by Category</CardTitle>
        </CardHeader>
        <CardContent>
          <MaintenanceCategoryChart data={categoryBreakdown} isLoading={isLoading} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Maintenance Requests</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={columns}
            data={requests}
            isLoading={isLoading}
            emptyMessage="No maintenance data available"
          />
        </CardContent>
      </Card>
    </div>
  )
}
