import { useState } from 'react'
import { Building2, Home, TrendingUp, TrendingDown } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import PageHeader from '@/components/common/PageHeader'
import StatCard from '@/components/common/StatCard'
import FilterBar from '@/components/common/FilterBar'
import DataTable from '@/components/common/DataTable'
import ExportButton from '@/components/common/ExportButton'
import OccupancyChart from '@/components/charts/OccupancyChart'
import OccupancyGauge from '@/components/charts/OccupancyGauge'
import { useOccupancyReport, useExportReport } from '@/hooks/useReports'
import usePageTitle from '@/hooks/usePageTitle'
import ROUTES from '@/config/routes'

const columns = [
  { key: 'property_name', label: 'Property', sortable: true },
  { key: 'total_units', label: 'Total Units', sortable: true },
  { key: 'occupied_units', label: 'Occupied', sortable: true },
  { key: 'vacant_units', label: 'Vacant', sortable: true },
  {
    key: 'occupancy_rate',
    label: 'Occupancy Rate',
    sortable: true,
    render: (val) => (
      <div className="flex items-center gap-2">
        <div className="w-20 h-2 rounded-full bg-muted overflow-hidden">
          <div
            className="h-full rounded-full bg-blue-500"
            style={{ width: `${Math.min(val, 100)}%` }}
          />
        </div>
        <span className="text-sm font-medium">{val}%</span>
      </div>
    ),
  },
]

export default function OccupancyReport() {
  usePageTitle('Occupancy Report')

  const [filters, setFilters] = useState({ property_id: '', date_from: '', date_to: '' })
  const { data, isLoading } = useOccupancyReport(filters)
  const exportMutation = useExportReport()

  const report = data?.data ?? data ?? {}
  const summary = report.summary ?? {}
  const properties = report.properties ?? []
  const trend = report.trend ?? []

  const handleFilterChange = (key, value) => setFilters((p) => ({ ...p, [key]: value }))
  const handleFilterReset = () => setFilters({ property_id: '', date_from: '', date_to: '' })

  const handleExport = (format) => {
    exportMutation.mutate({ type: 'occupancy', format, ...filters })
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Occupancy Report"
        subtitle="Property and unit occupancy analytics"
        breadcrumbs={[
          { label: 'Dashboard', href: '/' },
          { label: 'Reports', href: ROUTES.REPORTS.DASHBOARD },
          { label: 'Occupancy' },
        ]}
        actions={[]}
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
          title="Overall Occupancy"
          value={`${summary.overall_rate ?? 0}%`}
          icon={Building2}
          color="blue"
          isLoading={isLoading}
        />
        <StatCard
          title="Total Units"
          value={summary.total_units ?? 0}
          icon={Home}
          color="slate"
          isLoading={isLoading}
        />
        <StatCard
          title="Occupied Units"
          value={summary.occupied_units ?? 0}
          icon={TrendingUp}
          color="green"
          isLoading={isLoading}
        />
        <StatCard
          title="Vacant Units"
          value={summary.vacant_units ?? 0}
          icon={TrendingDown}
          color="red"
          isLoading={isLoading}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Occupancy Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <OccupancyChart data={trend} isLoading={isLoading} height={320} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Current Rate</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-center">
            <OccupancyGauge
              rate={summary.overall_rate ?? 0}
              totalUnits={summary.total_units}
              occupiedUnits={summary.occupied_units}
              isLoading={isLoading}
            />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Property Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={columns}
            data={properties}
            isLoading={isLoading}
            emptyMessage="No occupancy data available"
          />
        </CardContent>
      </Card>
    </div>
  )
}
