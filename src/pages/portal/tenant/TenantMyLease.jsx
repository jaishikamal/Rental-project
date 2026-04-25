import { useState } from 'react'
import {
  Download,
  CalendarClock,
  Building2,
  Home,
  DollarSign,
  User,
  Phone,
  Mail,
  ChevronDown,
  AlertTriangle,
  Loader2,
} from 'lucide-react'

import { useTenantPortalLease, useDownloadTenantPortalLease } from '@/hooks/useTenantPortal'
import { formatCurrency, formatDate } from '@/utils/formatters'
import LeaseCountdown from '@/components/common/LeaseCountdown'
import StatusBadge from '@/components/common/StatusBadge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'
import { differenceInDays, parseISO } from 'date-fns'

function InfoRow({ label, value, icon: Icon }) {
  return (
    <div className="flex items-start gap-3 py-2">
      {Icon && <Icon className="size-4 mt-0.5 text-muted-foreground shrink-0" />}
      <div className="flex-1 grid grid-cols-2 gap-x-2">
        <span className="text-sm text-muted-foreground">{label}</span>
        <span className="text-sm font-medium">{value ?? '—'}</span>
      </div>
    </div>
  )
}

export default function TenantMyLease() {
  const { data, isLoading } = useTenantPortalLease()
  const downloadLease = useDownloadTenantPortalLease()
  const [termsOpen, setTermsOpen] = useState(false)

  const lease = data?.data ?? data

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-[400px]" />
      </div>
    )
  }

  if (!lease) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-2 text-center">
        <CalendarClock className="size-12 text-muted-foreground" />
        <h2 className="text-lg font-semibold">No Active Lease</h2>
        <p className="text-sm text-muted-foreground">You don't have an active lease at the moment.</p>
      </div>
    )
  }

  const daysRemaining = lease.end_date
    ? differenceInDays(parseISO(lease.end_date), new Date())
    : null

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">My Lease</h1>
          <p className="text-sm text-muted-foreground">Your current lease agreement details</p>
        </div>
        <Button
          onClick={() => downloadLease.mutate()}
          disabled={downloadLease.isPending}
        >
          {downloadLease.isPending ? (
            <Loader2 className="size-4 mr-2 animate-spin" />
          ) : (
            <Download className="size-4 mr-2" />
          )}
          Download PDF
        </Button>
      </div>

      {/* Renewal banner */}
      {daysRemaining !== null && daysRemaining > 0 && daysRemaining <= 30 && (
        <div className="flex items-center gap-3 p-4 rounded-lg border border-amber-300/50 bg-amber-50 dark:bg-amber-950/20">
          <AlertTriangle className="size-5 text-amber-600 shrink-0" />
          <div>
            <p className="text-sm font-medium text-amber-800 dark:text-amber-400">
              Your lease expires in {daysRemaining} day{daysRemaining !== 1 ? 's' : ''}
            </p>
            <p className="text-xs text-muted-foreground">
              Please contact your landlord to discuss renewal.
            </p>
          </div>
        </div>
      )}

      {/* Lease countdown */}
      <Card>
        <CardContent className="flex flex-col md:flex-row items-center justify-between gap-6 p-6">
          <div className="space-y-1">
            <h3 className="font-semibold">Lease Period</h3>
            <p className="text-sm text-muted-foreground">
              {formatDate(lease.start_date, 'dd MMMM yyyy')} – {formatDate(lease.end_date, 'dd MMMM yyyy')}
            </p>
            <StatusBadge status={lease.status} type="lease" />
          </div>
          <LeaseCountdown
            startDate={lease.start_date}
            endDate={lease.end_date}
            status={lease.status}
          />
        </CardContent>
      </Card>

      {/* Details grid */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Property & Unit */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Building2 className="size-4" />
              Property & Unit
            </CardTitle>
          </CardHeader>
          <CardContent>
            <InfoRow icon={Building2} label="Property" value={lease.property_name} />
            <InfoRow icon={Home} label="Unit" value={lease.unit_name} />
            {lease.address && <InfoRow label="Address" value={lease.address} />}
          </CardContent>
        </Card>

        {/* Financial */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <DollarSign className="size-4" />
              Financial Details
            </CardTitle>
          </CardHeader>
          <CardContent>
            <InfoRow icon={DollarSign} label="Monthly Rent" value={formatCurrency(lease.rent_amount)} />
            {lease.security_deposit !== undefined && (
              <InfoRow label="Security Deposit" value={formatCurrency(lease.security_deposit)} />
            )}
            {lease.payment_day && <InfoRow label="Due Day" value={`${lease.payment_day}${getOrdinalSuffix(lease.payment_day)} of each month`} />}
            {lease.late_fee && <InfoRow label="Late Fee" value={formatCurrency(lease.late_fee)} />}
          </CardContent>
        </Card>

        {/* Landlord */}
        {lease.landlord && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <User className="size-4" />
                Landlord
              </CardTitle>
            </CardHeader>
            <CardContent>
              <InfoRow icon={User} label="Name" value={lease.landlord.name} />
              {lease.landlord.email && (
                <InfoRow icon={Mail} label="Email" value={lease.landlord.email} />
              )}
              {lease.landlord.phone && (
                <InfoRow icon={Phone} label="Phone" value={lease.landlord.phone} />
              )}
            </CardContent>
          </Card>
        )}

        {/* Dates */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <CalendarClock className="size-4" />
              Key Dates
            </CardTitle>
          </CardHeader>
          <CardContent>
            <InfoRow label="Start Date" value={formatDate(lease.start_date)} />
            <InfoRow label="End Date" value={formatDate(lease.end_date)} />
            {lease.move_in_date && <InfoRow label="Move-in" value={formatDate(lease.move_in_date)} />}
            {lease.notice_period && <InfoRow label="Notice Period" value={`${lease.notice_period} days`} />}
          </CardContent>
        </Card>
      </div>

      {/* Terms & Conditions */}
      {lease.terms && (
        <Card>
          <CardHeader
            className="cursor-pointer hover:bg-accent/50 transition-colors"
            onClick={() => setTermsOpen(!termsOpen)}
          >
            <CardTitle className="text-base flex items-center justify-between">
              <span>Terms & Conditions</span>
              <ChevronDown className={`size-4 transition-transform ${termsOpen ? 'rotate-180' : ''}`} />
            </CardTitle>
          </CardHeader>
          {termsOpen && (
            <CardContent className="pt-0">
              <Separator className="mb-4" />
              <div className="prose prose-sm dark:prose-invert max-w-none text-sm text-muted-foreground whitespace-pre-wrap">
                {lease.terms}
              </div>
            </CardContent>
          )}
        </Card>
      )}

      {/* Payment schedule */}
      {lease.payment_schedule?.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Payment Schedule</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2 font-medium text-muted-foreground">Due Date</th>
                    <th className="text-left py-2 font-medium text-muted-foreground">Amount</th>
                    <th className="text-left py-2 font-medium text-muted-foreground">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {lease.payment_schedule.map((item, idx) => (
                    <tr key={idx} className="border-b last:border-0">
                      <td className="py-2">{formatDate(item.due_date)}</td>
                      <td className="py-2">{formatCurrency(item.amount)}</td>
                      <td className="py-2">
                        <StatusBadge status={item.status} type="payment" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function getOrdinalSuffix(n) {
  const s = ['th', 'st', 'nd', 'rd']
  const v = n % 100
  return s[(v - 20) % 10] || s[v] || s[0]
}
