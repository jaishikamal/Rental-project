import { useState, useMemo } from 'react'
import {
  DollarSign,
  TrendingUp,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Download,
  Filter,
} from 'lucide-react'

import { useLandlordRevenue } from '@/hooks/useLandlordPortal'
import { formatCurrency, formatDate, formatMonthYear } from '@/utils/formatters'
import { cn } from '@/lib/utils'
import RevenueChart from '@/components/charts/RevenueChart'
import PaymentStatusChart from '@/components/charts/PaymentStatusChart'
import StatusBadge from '@/components/common/StatusBadge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

function SummaryCard({ title, value, icon: Icon, color, isLoading }) {
  const colorMap = {
    green:  'bg-green-50 text-green-600 dark:bg-green-950/30 dark:text-green-400',
    blue:   'bg-blue-50 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400',
    amber:  'bg-amber-50 text-amber-600 dark:bg-amber-950/30 dark:text-amber-400',
    red:    'bg-red-50 text-red-600 dark:bg-red-950/30 dark:text-red-400',
  }

  if (isLoading) return <Skeleton className="h-24 rounded-xl" />

  return (
    <Card>
      <CardContent className="flex items-center gap-4 p-4">
        <div className={cn('size-11 rounded-lg flex items-center justify-center shrink-0', colorMap[color])}>
          <Icon className="size-5" />
        </div>
        <div>
          <p className="text-xl font-bold">{value}</p>
          <p className="text-xs text-muted-foreground">{title}</p>
        </div>
      </CardContent>
    </Card>
  )
}

const currentYear = new Date().getFullYear()
const years = Array.from({ length: 3 }, (_, i) => currentYear - i)

export default function LandlordMyRevenue() {
  const [year, setYear] = useState(String(currentYear))
  const { data, isLoading } = useLandlordRevenue({ year })

  const revenue = data?.data ?? data ?? {}
  const summary = revenue.summary ?? {}
  const chartData = revenue.chart ?? []
  const statusData = revenue.payment_status ?? []
  const breakdown = revenue.breakdown ?? []

  const handleExportCSV = () => {
    if (!Array.isArray(breakdown) || breakdown.length === 0) return

    const headers = ['Month', 'Property', 'Amount Collected', 'Amount Due', 'Status']
    const rows = breakdown.map((r) => [
      r.month,
      r.property_name,
      r.collected,
      r.due,
      r.status,
    ])

    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `revenue-${year}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Revenue</h1>
          <p className="text-sm text-muted-foreground">Track your rental income and payments</p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={year} onValueChange={setYear}>
            <SelectTrigger className="w-28">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {years.map((y) => (
                <SelectItem key={y} value={String(y)}>
                  {y}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" onClick={handleExportCSV} disabled={!breakdown.length}>
            <Download className="size-4 mr-1" />
            CSV
          </Button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <SummaryCard
          title="Total Revenue"
          value={formatCurrency(summary.total_revenue ?? 0)}
          icon={DollarSign}
          color="green"
          isLoading={isLoading}
        />
        <SummaryCard
          title="Collected"
          value={formatCurrency(summary.collected ?? 0)}
          icon={CheckCircle2}
          color="blue"
          isLoading={isLoading}
        />
        <SummaryCard
          title="Pending"
          value={formatCurrency(summary.pending ?? 0)}
          icon={Clock}
          color="amber"
          isLoading={isLoading}
        />
        <SummaryCard
          title="Overdue"
          value={formatCurrency(summary.overdue ?? 0)}
          icon={AlertTriangle}
          color="red"
          isLoading={isLoading}
        />
      </div>

      {/* Charts */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="size-4" />
              Revenue Trend
            </CardTitle>
          </CardHeader>
          <CardContent>
            <RevenueChart data={chartData} isLoading={isLoading} height={280} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Payment Status</CardTitle>
          </CardHeader>
          <CardContent>
            <PaymentStatusChart data={statusData} isLoading={isLoading} height={280} />
          </CardContent>
        </Card>
      </div>

      {/* Breakdown table */}
      {!isLoading && Array.isArray(breakdown) && breakdown.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Revenue Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2 font-medium text-muted-foreground">Month</th>
                  <th className="text-left py-2 font-medium text-muted-foreground">Property</th>
                  <th className="text-right py-2 font-medium text-muted-foreground">Due</th>
                  <th className="text-right py-2 font-medium text-muted-foreground">Collected</th>
                  <th className="text-left py-2 font-medium text-muted-foreground">Status</th>
                </tr>
              </thead>
              <tbody>
                {breakdown.map((row, idx) => (
                  <tr key={idx} className="border-b last:border-0">
                    <td className="py-2">{row.month}</td>
                    <td className="py-2">{row.property_name}</td>
                    <td className="py-2 text-right">{formatCurrency(row.due)}</td>
                    <td className="py-2 text-right">{formatCurrency(row.collected)}</td>
                    <td className="py-2">
                      {row.status && <StatusBadge status={row.status} type="payment" />}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
