import { useState, useMemo } from 'react'
import {
  DollarSign,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Download,
  Filter,
} from 'lucide-react'

import { useTenantPortalPayments } from '@/hooks/useTenantPortal'
import { formatCurrency, formatDate } from '@/utils/formatters'
import { cn } from '@/lib/utils'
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

export default function TenantMyPayments() {
  const [statusFilter, setStatusFilter] = useState('all')
  const { data, isLoading } = useTenantPortalPayments({ status: statusFilter !== 'all' ? statusFilter : undefined })

  const payments = data?.data ?? data ?? []

  const summary = useMemo(() => {
    const all = Array.isArray(payments) ? payments : []
    const paid = all.filter((p) => p.status === 'paid')
    const overdue = all.filter((p) => p.status === 'overdue')
    const pending = all.filter((p) => p.status === 'pending')

    return {
      totalPaid: paid.reduce((s, p) => s + Number(p.amount || 0), 0),
      paidCount: paid.length,
      overdueAmount: overdue.reduce((s, p) => s + Number(p.amount || 0), 0),
      overdueCount: overdue.length,
      pendingAmount: pending.reduce((s, p) => s + Number(p.amount || 0), 0),
      pendingCount: pending.length,
    }
  }, [payments])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">My Payments</h1>
        <p className="text-sm text-muted-foreground">Track your rent payments and history</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <SummaryCard
          title="Total Paid"
          value={formatCurrency(summary.totalPaid)}
          subtitle={`${summary.paidCount} payment${summary.paidCount !== 1 ? 's' : ''}`}
          icon={CheckCircle2}
          color="green"
          isLoading={isLoading}
        />
        <SummaryCard
          title="Pending"
          value={formatCurrency(summary.pendingAmount)}
          subtitle={`${summary.pendingCount} pending`}
          icon={Clock}
          color="amber"
          isLoading={isLoading}
        />
        <SummaryCard
          title="Overdue"
          value={formatCurrency(summary.overdueAmount)}
          subtitle={`${summary.overdueCount} overdue`}
          icon={AlertTriangle}
          color="red"
          isLoading={isLoading}
        />
      </div>

      {/* Overdue banner */}
      {summary.overdueCount > 0 && !isLoading && (
        <div className="flex items-center gap-3 p-4 rounded-lg border border-destructive/30 bg-destructive/5">
          <AlertTriangle className="size-5 text-destructive shrink-0" />
          <p className="text-sm font-medium text-destructive">
            You have {summary.overdueCount} overdue payment{summary.overdueCount !== 1 ? 's' : ''} totalling{' '}
            {formatCurrency(summary.overdueAmount)}. Please arrange payment as soon as possible.
          </p>
        </div>
      )}

      {/* Filter */}
      <div className="flex items-center gap-3">
        <Filter className="size-4 text-muted-foreground" />
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="All Statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="paid">Paid</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="overdue">Overdue</SelectItem>
            <SelectItem value="partial">Partial</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Payment cards */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-20 rounded-xl" />
          ))}
        </div>
      ) : !Array.isArray(payments) || payments.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <DollarSign className="size-12 text-muted-foreground mb-2" />
            <p className="text-sm text-muted-foreground">No payments found.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {payments.map((payment) => (
            <Card key={payment.id}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-base font-semibold">{formatCurrency(payment.amount)}</span>
                      <StatusBadge status={payment.status} type="payment" />
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1">
                      <span className="text-xs text-muted-foreground">
                        Due: {formatDate(payment.due_date)}
                      </span>
                      {payment.payment_date && (
                        <span className="text-xs text-muted-foreground">
                          Paid: {formatDate(payment.payment_date)}
                        </span>
                      )}
                      {payment.payment_method && (
                        <span className="text-xs text-muted-foreground capitalize">
                          via {payment.payment_method.replace('_', ' ')}
                        </span>
                      )}
                    </div>
                    {payment.reference_number && (
                      <p className="text-xs text-muted-foreground mt-1">Ref: {payment.reference_number}</p>
                    )}
                  </div>
                  {payment.receipt_url && (
                    <Button
                      variant="outline"
                      size="sm"
                      asChild
                    >
                      <a href={payment.receipt_url} target="_blank" rel="noopener noreferrer">
                        <Download className="size-4 mr-1" />
                        Receipt
                      </a>
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

function SummaryCard({ title, value, subtitle, icon: Icon, color, isLoading }) {
  const colorMap = {
    green: 'bg-green-50 text-green-600 dark:bg-green-950/30 dark:text-green-400',
    amber: 'bg-amber-50 text-amber-600 dark:bg-amber-950/30 dark:text-amber-400',
    red:   'bg-red-50 text-red-600 dark:bg-red-950/30 dark:text-red-400',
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
          {subtitle && <p className="text-[11px] text-muted-foreground">{subtitle}</p>}
        </div>
      </CardContent>
    </Card>
  )
}
