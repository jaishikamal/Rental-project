import { useState } from 'react'
import { Users, UserCheck, UserX, UserPlus } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import PageHeader from '@/components/common/PageHeader'
import StatCard from '@/components/common/StatCard'
import FilterBar from '@/components/common/FilterBar'
import DataTable from '@/components/common/DataTable'
import ExportButton from '@/components/common/ExportButton'
import StatusBadge from '@/components/common/StatusBadge'
import { useTenantReport, useExportReport } from '@/hooks/useReports'
import { formatDate } from '@/utils/formatters'
import usePageTitle from '@/hooks/usePageTitle'
import ROUTES from '@/config/routes'

const columns = [
  { key: 'name', label: 'Tenant', sortable: true },
  { key: 'email', label: 'Email', sortable: true },
  { key: 'phone', label: 'Phone' },
  { key: 'property_name', label: 'Property', sortable: true },
  { key: 'unit_number', label: 'Unit' },
  {
    key: 'lease_status',
    label: 'Lease Status',
    render: (val) => <StatusBadge status={val} type="lease" />,
  },
  {
    key: 'lease_end',
    label: 'Lease End',
    sortable: true,
    render: (val) => formatDate(val),
  },
  {
    key: 'move_in_date',
    label: 'Move-in Date',
    sortable: true,
    render: (val) => formatDate(val),
  },
]

export default function TenantReport() {
  usePageTitle('Tenant Report')

  const [filters, setFilters] = useState({ status: '', property_id: '' })
  const { data, isLoading } = useTenantReport(filters)
  const exportMutation = useExportReport()

  const report = data?.data ?? data ?? {}
  const summary = report.summary ?? {}
  const tenants = report.tenants ?? []

  const handleFilterChange = (key, value) => setFilters((p) => ({ ...p, [key]: value }))
  const handleFilterReset = () => setFilters({ status: '', property_id: '' })

  const handleExport = (format) => {
    exportMutation.mutate({ type: 'tenant', format, ...filters })
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tenant Report"
        subtitle="Tenant demographics and lease status overview"
        breadcrumbs={[
          { label: 'Dashboard', href: '/' },
          { label: 'Reports', href: ROUTES.REPORTS.DASHBOARD },
          { label: 'Tenants' },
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
          {
            key: 'status',
            label: 'Lease Status',
            type: 'select',
            options: [
              { value: 'active', label: 'Active' },
              { value: 'expiring', label: 'Expiring Soon' },
              { value: 'expired', label: 'Expired' },
            ],
          },
        ]}
        values={filters}
        onChange={handleFilterChange}
        onReset={handleFilterReset}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Tenants"
          value={summary.total_tenants ?? 0}
          icon={Users}
          color="blue"
          isLoading={isLoading}
        />
        <StatCard
          title="Active Leases"
          value={summary.active_leases ?? 0}
          icon={UserCheck}
          color="green"
          isLoading={isLoading}
        />
        <StatCard
          title="Expiring Soon"
          value={summary.expiring_soon ?? 0}
          icon={UserPlus}
          color="amber"
          isLoading={isLoading}
        />
        <StatCard
          title="Expired"
          value={summary.expired ?? 0}
          icon={UserX}
          color="red"
          isLoading={isLoading}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Tenant List</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={columns}
            data={tenants}
            isLoading={isLoading}
            emptyMessage="No tenant data available"
          />
        </CardContent>
      </Card>
    </div>
  )
}
