import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  ArrowLeft, CreditCard, CalendarDays, User, Building2,
  DollarSign, FileText, Download, AlertCircle, Loader2,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Separator } from '@/components/ui/separator'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import PageHeader from '@/components/common/PageHeader'
import RecordPaymentFormComponent from '@/components/forms/RecordPaymentForm'
import { usePayment, useRecordPayment, useDownloadReceipt } from '@/hooks/usePayments'
import { formatDate, formatCurrency } from '@/utils/formatters'
import { PAYMENT_TYPES, PAYMENT_METHODS } from '@/utils/constants'
import usePageTitle from '@/hooks/usePageTitle'
import { usePermission } from '@/hooks/usePermission'
import { cn } from '@/lib/utils'

const RECORDABLE_STATUSES = ['pending', 'partial', 'overdue']

function InfoRow({ label, value, className }) {
  return (
    <div className="flex justify-between items-center py-2 border-b last:border-0">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className={cn('text-sm font-medium', className)}>{value ?? '-'}</span>
    </div>
  )
}

function SkeletonCard() {
  return (
    <Card>
      <CardHeader><Skeleton className="h-5 w-32" /></CardHeader>
      <CardContent className="space-y-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-8 w-full rounded" />
        ))}
      </CardContent>
    </Card>
  )
}

export default function PaymentDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { can } = usePermission()
  const [recordOpen, setRecordOpen] = useState(false)

  const { data, isLoading, isError, refetch } = usePayment(id)
  const recordPayment = useRecordPayment()
  const downloadReceipt = useDownloadReceipt?.()

  usePageTitle(data?.data ? `Payment ${data.data.payment_reference ?? `#${id}`}` : 'Payment')

  const payment = data?.data ?? data

  if (isLoading) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-10 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SkeletonCard /><SkeletonCard /><SkeletonCard /><SkeletonCard />
        </div>
      </div>
    )
  }

  if (isError || !payment) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-3">
        <AlertCircle className="size-8 text-muted-foreground" />
        <p className="text-sm text-muted-foreground">Payment not found.</p>
        <Button variant="outline" size="sm" onClick={() => refetch()}>Retry</Button>
      </div>
    )
  }

  const paymentType = PAYMENT_TYPES.find((t) => t.value === payment.payment_type)
  const paymentMethod = PAYMENT_METHODS.find((m) => m.value === payment.payment_method)
  const canRecord = RECORDABLE_STATUSES.includes(payment.status) && can('payments-record')

  return (
    <div className="space-y-5">
      <PageHeader
        title={`Payment ${payment.payment_reference ?? '#' + id}`}
        breadcrumbs={[
          { label: 'Payments', href: '/payments' },
          { label: payment.payment_reference ?? `#${id}` },
        ]}
        actions={[
          ...(canRecord ? [{
            label: 'Record Payment',
            icon: <CreditCard className="size-4 mr-1" />,
            onClick: () => setRecordOpen(true),
          }] : []),
          ...(payment.receipt_url ? [{
            label: 'Download Receipt',
            icon: <Download className="size-4 mr-1" />,
            onClick: () => downloadReceipt?.mutate(payment.id),
            variant: 'outline',
          }] : []),
          {
            label: 'Back',
            icon: <ArrowLeft className="size-4 mr-1" />,
            onClick: () => navigate('/payments'),
            variant: 'outline',
          },
        ]}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Payment Summary */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <DollarSign className="size-4" /> Payment Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <InfoRow label="Reference"      value={payment.payment_reference} />
            <InfoRow label="Type"           value={paymentType?.label ?? payment.payment_type} />
            <InfoRow label="Month / Year"   value={payment.month_year} />
            <InfoRow label="Total Amount"   value={formatCurrency(payment.amount)} />
            <InfoRow label="Paid Amount"    value={formatCurrency(payment.paid_amount)} />
            <InfoRow
              label="Balance"
              value={formatCurrency(payment.balance)}
              className={payment.balance > 0 ? 'text-destructive' : 'text-emerald-600'}
            />
            <div className="flex justify-between items-center py-2">
              <span className="text-sm text-muted-foreground">Status</span>
              <Badge
                className="text-xs"
                style={payment.status_color ? { backgroundColor: payment.status_color + '22', color: payment.status_color, borderColor: payment.status_color + '44' } : {}}
                variant="outline"
              >
                {payment.status?.charAt(0).toUpperCase() + payment.status?.slice(1) ?? '-'}
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Dates & Method */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <CalendarDays className="size-4" /> Dates &amp; Method
            </CardTitle>
          </CardHeader>
          <CardContent>
            <InfoRow label="Due Date"        value={formatDate(payment.due_date)} />
            <InfoRow label="Paid Date"       value={formatDate(payment.paid_date)} />
            <InfoRow label="Payment Method"  value={paymentMethod?.label ?? payment.payment_method} />
            <InfoRow label="Receipt #"       value={payment.receipt_number} />
            {payment.notes && (
              <div className="pt-3">
                <p className="text-xs text-muted-foreground mb-1">Notes</p>
                <p className="text-sm">{payment.notes}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Tenant Info */}
        {payment.tenant && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <User className="size-4" /> Tenant
              </CardTitle>
            </CardHeader>
            <CardContent>
              <InfoRow label="Name"  value={
                <Link to={`/tenants/${payment.tenant.id}`} className="hover:underline">
                  {payment.tenant.full_name ?? `${payment.tenant.first_name ?? ''} ${payment.tenant.last_name ?? ''}`.trim()}
                </Link>
              } />
              <InfoRow label="Email" value={payment.tenant.email} />
              <InfoRow label="Phone" value={payment.tenant.phone} />
            </CardContent>
          </Card>
        )}

        {/* Lease Info */}
        {payment.lease && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <Building2 className="size-4" /> Lease
              </CardTitle>
            </CardHeader>
            <CardContent>
              <InfoRow label="Lease Code" value={
                <Link to={`/leases/${payment.lease.id}`} className="hover:underline">
                  {payment.lease.lease_code ?? `#${payment.lease.id}`}
                </Link>
              } />
              <InfoRow label="Unit"       value={payment.lease.property_unit?.unit_number} />
              <InfoRow label="Property"   value={payment.lease.property_unit?.property?.name} />
              <InfoRow label="Status"     value={payment.lease.status} />
            </CardContent>
          </Card>
        )}
      </div>

      {/* Recorded By */}
      {payment.recorded_by && (
        <div className="text-xs text-muted-foreground text-right">
          Recorded by <span className="font-medium">{payment.recorded_by.name}</span>
        </div>
      )}

      {/* Record Payment Dialog */}
      <Dialog open={recordOpen} onOpenChange={setRecordOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Record Payment</DialogTitle>
          </DialogHeader>
          <RecordPaymentFormComponent
            paymentId={id}
            expectedAmount={payment.balance ?? payment.amount}
            onSubmit={(fd) =>
              recordPayment.mutate(
                { id, formData: fd },
                { onSuccess: () => setRecordOpen(false) },
              )
            }
            isLoading={recordPayment.isPending}
          />
        </DialogContent>
      </Dialog>
    </div>
  )
}
