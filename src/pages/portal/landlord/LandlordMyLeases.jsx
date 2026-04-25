import { useMemo } from 'react'
import { FileText } from 'lucide-react'

import { useLandlordLeases } from '@/hooks/useLandlordPortal'
import { formatCurrency, formatDate } from '@/utils/formatters'
import StatusBadge from '@/components/common/StatusBadge'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

const columns = [
  {
    key: 'tenant_name',
    label: 'Tenant',
    render: (row) => (
      <div>
        <p className="font-medium text-sm">{row.tenant_name}</p>
        <p className="text-xs text-muted-foreground">{row.property_name} · {row.unit_name}</p>
      </div>
    ),
  },
  {
    key: 'rent_amount',
    label: 'Rent',
    render: (row) => formatCurrency(row.rent_amount),
  },
  {
    key: 'start_date',
    label: 'Start',
    render: (row) => formatDate(row.start_date, 'dd MMM yyyy'),
  },
  {
    key: 'end_date',
    label: 'End',
    render: (row) => formatDate(row.end_date, 'dd MMM yyyy'),
  },
  {
    key: 'status',
    label: 'Status',
    render: (row) => <StatusBadge status={row.status} type="lease" />,
  },
]

export default function LandlordMyLeases() {
  const { data, isLoading } = useLandlordLeases({})
  const leases = data?.data ?? data ?? []

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">My Leases</h1>
        <p className="text-sm text-muted-foreground">
          {Array.isArray(leases) ? leases.length : 0} lease agreement{leases.length !== 1 ? 's' : ''}
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-16 rounded-xl" />
          ))}
        </div>
      ) : !Array.isArray(leases) || leases.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <FileText className="size-12 text-muted-foreground mb-2" />
            <p className="text-sm text-muted-foreground">No leases found.</p>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden md:block border rounded-lg overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  {columns.map((col) => (
                    <th key={col.key} className="text-left py-3 px-4 font-medium text-muted-foreground">
                      {col.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {leases.map((lease) => (
                  <tr key={lease.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                    {columns.map((col) => (
                      <td key={col.key} className="py-3 px-4">
                        {col.render(lease)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden space-y-3">
            {leases.map((lease) => (
              <Card key={lease.id}>
                <CardContent className="p-4 space-y-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium text-sm">{lease.tenant_name}</p>
                      <p className="text-xs text-muted-foreground">{lease.property_name} · {lease.unit_name}</p>
                    </div>
                    <StatusBadge status={lease.status} type="lease" />
                  </div>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                    <span className="text-muted-foreground">Rent</span>
                    <span className="font-medium">{formatCurrency(lease.rent_amount)}</span>
                    <span className="text-muted-foreground">Period</span>
                    <span className="text-xs">
                      {formatDate(lease.start_date, 'dd MMM')} – {formatDate(lease.end_date, 'dd MMM yyyy')}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
