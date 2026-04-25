import { useState } from 'react'
import { BarChart3, Building2, DollarSign } from 'lucide-react'

import {
  useLandlordOccupancyReport,
  useLandlordPaymentReport,
} from '@/hooks/useLandlordPortal'
import { formatCurrency } from '@/utils/formatters'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import StatusBadge from '@/components/common/StatusBadge'

const currentYear = new Date().getFullYear()
const months = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

export default function LandlordReports() {
  const [occYear, setOccYear] = useState(String(currentYear))
  const [payMonth, setPayMonth] = useState(String(new Date().getMonth() + 1))
  const [payYear, setPayYear] = useState(String(currentYear))

  const { data: occData, isLoading: occLoading } = useLandlordOccupancyReport({ year: occYear })
  const { data: payData, isLoading: payLoading } = useLandlordPaymentReport({ month: payMonth, year: payYear })

  const occupancy = occData?.data ?? occData ?? []
  const payments = payData?.data ?? payData ?? []

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Reports</h1>
        <p className="text-sm text-muted-foreground">Occupancy and payment reports for your properties</p>
      </div>

      {/* Occupancy Report */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Building2 className="size-4" />
            Occupancy Report
          </CardTitle>
          <Select value={occYear} onValueChange={setOccYear}>
            <SelectTrigger className="w-24">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {[currentYear, currentYear - 1, currentYear - 2].map((y) => (
                <SelectItem key={y} value={String(y)}>{y}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardHeader>
        <CardContent>
          {occLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => <Skeleton key={i} className="h-16" />)}
            </div>
          ) : !Array.isArray(occupancy) || occupancy.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">No occupancy data available.</p>
          ) : (
            <div className="space-y-4">
              {occupancy.map((item, idx) => {
                const rate = item.total_units > 0
                  ? Math.round((item.occupied_units / item.total_units) * 100)
                  : 0

                return (
                  <div key={idx} className="rounded-lg border p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-sm font-medium">{item.property_name}</h4>
                        <p className="text-xs text-muted-foreground">{item.address}</p>
                      </div>
                      <Badge variant={rate >= 80 ? 'default' : rate >= 50 ? 'secondary' : 'outline'}>
                        {rate}%
                      </Badge>
                    </div>
                    <div className="h-2 rounded-full bg-muted overflow-hidden">
                      <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${rate}%` }} />
                    </div>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span>{item.total_units} total</span>
                      <span>{item.occupied_units} occupied</span>
                      <span>{item.vacant_units ?? (item.total_units - item.occupied_units)} vacant</span>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Payment Report */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <DollarSign className="size-4" />
            Payment Report
          </CardTitle>
          <div className="flex items-center gap-2">
            <Select value={payMonth} onValueChange={setPayMonth}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {months.map((m, i) => (
                  <SelectItem key={i} value={String(i + 1)}>{m}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={payYear} onValueChange={setPayYear}>
              <SelectTrigger className="w-24">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[currentYear, currentYear - 1].map((y) => (
                  <SelectItem key={y} value={String(y)}>{y}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {payLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => <Skeleton key={i} className="h-12" />)}
            </div>
          ) : !Array.isArray(payments) || payments.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">No payment data for this period.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2 font-medium text-muted-foreground">Tenant</th>
                    <th className="text-left py-2 font-medium text-muted-foreground">Property / Unit</th>
                    <th className="text-right py-2 font-medium text-muted-foreground">Amount Due</th>
                    <th className="text-right py-2 font-medium text-muted-foreground">Amount Paid</th>
                    <th className="text-left py-2 font-medium text-muted-foreground">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((row, idx) => (
                    <tr key={idx} className="border-b last:border-0">
                      <td className="py-2 font-medium">{row.tenant_name}</td>
                      <td className="py-2 text-muted-foreground">
                        {row.property_name}{row.unit_name ? ` · ${row.unit_name}` : ''}
                      </td>
                      <td className="py-2 text-right">{formatCurrency(row.amount_due ?? row.amount)}</td>
                      <td className="py-2 text-right">{formatCurrency(row.amount_paid ?? 0)}</td>
                      <td className="py-2">
                        <StatusBadge status={row.status} type="payment" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
