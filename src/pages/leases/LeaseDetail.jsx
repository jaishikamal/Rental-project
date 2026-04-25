import { useTransition, useMemo, useCallback, useState } from 'react'
import { useParams, useNavigate, Link, useSearchParams } from 'react-router-dom'
import {
  Copy, Check, Pencil, XCircle, RefreshCw, CreditCard, FileDown,
  Mail, Phone, Building, BedDouble, Bath, Ruler, Layers, User,
  Download, FileText, CalendarDays, Timer, Loader2, ChevronDown, ChevronUp,
} from 'lucide-react'
import { differenceInDays, parseISO, format } from 'date-fns'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Tooltip, TooltipContent, TooltipProvider, TooltipTrigger,
} from '@/components/ui/tooltip'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import PageHeader from '@/components/common/PageHeader'
import DataTable from '@/components/common/DataTable'
import StatusBadge from '@/components/common/StatusBadge'
import TerminateLeaseForm from '@/components/forms/TerminateLeaseForm'
import RenewLeaseForm from '@/components/forms/RenewLeaseForm'
import {
  useLease, useTerminateLease, useRenewLease, useDownloadLeaseDocument,
} from '@/hooks/useLeases'
import { usePayments } from '@/hooks/usePayments'
import { usePermission } from '@/hooks/usePermission'
import { useFileDownload } from '@/hooks/useFileDownload'
import {
  formatDate, formatCurrency, formatMonthYear, getInitials,
} from '@/utils/formatters'

// ── Copy button ───────────────────────────────────────────────────────────────

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false)
  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }, [text])

  return (
    <TooltipProvider delayDuration={300}>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="ghost" size="icon" className="size-6" onClick={handleCopy}>
            {copied ? <Check className="size-3 text-emerald-500" /> : <Copy className="size-3" />}
          </Button>
        </TooltipTrigger>
        <TooltipContent side="top" className="text-xs">
          {copied ? 'Copied!' : 'Copy'}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}

// ── Countdown component ───────────────────────────────────────────────────────

function LeaseCountdown({ endDate }) {
  if (!endDate) return null
  const days = differenceInDays(parseISO(endDate), new Date())
  if (days < 0) {
    return (
      <div className="flex items-center gap-2 rounded-lg bg-slate-100 dark:bg-slate-800 px-4 py-3">
        <Timer className="size-5 text-slate-500" />
        <div>
          <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">Lease Expired</p>
          <p className="text-xs text-muted-foreground">Expired {Math.abs(days)} days ago</p>
        </div>
      </div>
    )
  }

  const color = days <= 30 ? 'bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-400'
    : days <= 60 ? 'bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400'
    : 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400'

  return (
    <div className={`flex items-center gap-2 rounded-lg px-4 py-3 ${color}`}>
      <Timer className="size-5" />
      <div>
        <p className="text-sm font-semibold">{days} days remaining</p>
        <p className="text-xs opacity-70">Expires on {formatDate(endDate)}</p>
      </div>
    </div>
  )
}

// ── Info item ─────────────────────────────────────────────────────────────────

function InfoItem({ label, value, mono = false }) {
  return (
    <div className="flex justify-between text-sm py-2 border-b border-border last:border-0">
      <span className="text-muted-foreground">{label}</span>
      <span className={`font-medium text-right ${mono ? 'font-mono text-xs' : ''}`}>{value ?? '—'}</span>
    </div>
  )
}

// ── Skeleton ──────────────────────────────────────────────────────────────────

function DetailSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-8 w-48" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-4">
          <Skeleton className="h-48" />
          <Skeleton className="h-64" />
        </div>
        <div className="space-y-4">
          <Skeleton className="h-40" />
          <Skeleton className="h-40" />
        </div>
      </div>
    </div>
  )
}

// ── Main Component ────────────────────────────────────────────────────────────

export default function LeaseDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [, startTransition] = useTransition()
  const { can } = usePermission()
  const { download } = useFileDownload()

  const { data: lease, isLoading, isError } = useLease(id)
  const { data: paymentsData, isLoading: paymentsLoading } = usePayments({ lease_id: id })

  const terminateMutation = useTerminateLease()
  const renewMutation     = useRenewLease()
  const downloadMutation  = useDownloadLeaseDocument()

  // Open dialogs from URL params (from list page actions)
  const initialAction = searchParams.get('action')
  const [terminateOpen, setTerminateOpen] = useState(initialAction === 'terminate')
  const [renewOpen, setRenewOpen]         = useState(initialAction === 'renew')
  const [termsOpen, setTermsOpen]         = useState(false)

  const goTo = useCallback(
    (path) => startTransition(() => navigate(path)),
    [navigate],
  )

  const handleTerminate = useCallback(
    (data) => {
      terminateMutation.mutate(
        { id, data },
        { onSuccess: () => setTerminateOpen(false) },
      )
    },
    [terminateMutation, id],
  )

  const handleRenew = useCallback(
    (data) => {
      renewMutation.mutate(
        { id, data },
        { onSuccess: () => setRenewOpen(false) },
      )
    },
    [renewMutation, id],
  )

  const handleDownloadPdf = useCallback(() => {
    downloadMutation.mutate(id, {
      onSuccess: (blob) => {
        download(blob, `lease-${lease?.lease_code ?? id}.pdf`)
      },
    })
  }, [downloadMutation, id, download, lease])

  const payments  = paymentsData?.data ?? []
  const documents = lease?.documents ?? []

  // ── Payment columns ──

  const paymentColumns = useMemo(() => [
    { key: 'month_year', label: 'Month', render: (r) => formatMonthYear(r.month_year) },
    { key: 'amount',      label: 'Amount',  render: (r) => formatCurrency(r.amount) },
    { key: 'paid_amount', label: 'Paid',    render: (r) => formatCurrency(r.paid_amount) },
    {
      key: 'balance',
      label: 'Balance',
      render: (r) => {
        const bal = (r.amount ?? 0) - (r.paid_amount ?? 0)
        return <span className={bal > 0 ? 'text-destructive font-medium' : ''}>{formatCurrency(bal)}</span>
      },
    },
    { key: 'due_date', label: 'Due Date', render: (r) => formatDate(r.due_date) },
    { key: 'status',   label: 'Status',   render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'method',
      label: 'Method',
      render: (r) => <span className="text-sm capitalize">{r.payment_method ?? r.method ?? '—'}</span>,
    },
    {
      key: 'receipt',
      label: '',
      render: (r) =>
        r.receipt_url ? (
          <Button variant="ghost" size="sm" asChild>
            <a href={r.receipt_url} target="_blank" rel="noopener noreferrer">
              <Download className="size-3.5 mr-1" /> Receipt
            </a>
          </Button>
        ) : null,
    },
  ], [])

  // ── Document columns ──

  const documentColumns = useMemo(() => [
    {
      key: 'title',
      label: 'Title',
      render: (r) => (
        <div className="flex items-center gap-2">
          <FileText className="size-4 text-muted-foreground" />
          <span className="text-sm font-medium">{r.title}</span>
        </div>
      ),
    },
    {
      key: 'type',
      label: 'Type',
      render: (r) => <Badge variant="secondary" className="text-xs capitalize">{r.type?.replace(/_/g, ' ') ?? '—'}</Badge>,
    },
    {
      key: 'uploaded_by',
      label: 'Uploaded By',
      render: (r) => <span className="text-sm">{r.uploaded_by?.name ?? r.uploaded_by ?? '—'}</span>,
    },
    { key: 'date', label: 'Date', render: (r) => formatDate(r.uploaded_at ?? r.created_at) },
    {
      key: 'download',
      label: '',
      render: (r) =>
        r.file_url ? (
          <Button variant="ghost" size="sm" asChild>
            <a href={r.file_url} target="_blank" rel="noopener noreferrer">
              <Download className="size-3.5" />
            </a>
          </Button>
        ) : null,
    },
  ], [])

  if (isLoading) return <DetailSkeleton />

  if (isError || !lease) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-3">
        <p className="text-sm text-muted-foreground">Lease not found.</p>
        <Button variant="outline" size="sm" onClick={() => goTo('/leases')}>Back to Leases</Button>
      </div>
    )
  }

  const tenant   = lease.tenant
  const unit     = lease.unit
  const property = lease.property ?? unit?.property
  const landlord = lease.landlord ?? property?.landlord

  const tenantName   = tenant ? (tenant.full_name ?? `${tenant.first_name ?? ''} ${tenant.last_name ?? ''}`) : '—'
  const landlordName = landlord?.name ?? landlord?.full_name ?? '—'

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Lease ${lease.lease_code ?? `#${lease.id}`}`}
        breadcrumbs={[
          { label: 'Leases', href: '/leases' },
          { label: lease.lease_code ?? `#${lease.id}` },
        ]}
        actions={[
          {
            label: 'Edit',
            icon: <Pencil className="size-4 mr-1" />,
            onClick: () => goTo(`/leases/${id}/edit`),
            permission: 'leases-edit',
            variant: 'outline',
          },
        ]}
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* ── Left Column (2/3) ── */}
        <div className="md:col-span-2 space-y-5">
          {/* Lease Info Card */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Lease Information</CardTitle>
                <StatusBadge status={lease.status} />
              </div>
            </CardHeader>
            <CardContent className="space-y-0">
              <InfoItem
                label="Lease Code"
                value={
                  <span className="flex items-center gap-1">
                    <span className="font-mono text-xs">{lease.lease_code ?? `#${lease.id}`}</span>
                    <CopyButton text={lease.lease_code ?? String(lease.id)} />
                  </span>
                }
              />
              <InfoItem label="Start Date" value={formatDate(lease.start_date)} />
              <InfoItem label="End Date"   value={formatDate(lease.end_date)} />
              <InfoItem label="Rent"        value={`${formatCurrency(lease.rent_amount)} / month`} />
              <InfoItem label="Deposit"     value={formatCurrency(lease.deposit_amount)} />
              {lease.deposit_status && (
                <InfoItem label="Deposit Status" value={<StatusBadge status={lease.deposit_status} />} />
              )}
              {lease.payment_day && (
                <InfoItem label="Payment Day" value={`Day ${lease.payment_day} of each month`} />
              )}
              {lease.grace_period_days != null && (
                <InfoItem label="Grace Period" value={`${lease.grace_period_days} days`} />
              )}
              <InfoItem label="Lease Type" value={<span className="capitalize">{lease.lease_type?.replace(/_/g, ' ') ?? '—'}</span>} />
              <InfoItem
                label="Auto Renew"
                value={
                  <Badge variant={lease.auto_renew ? 'default' : 'secondary'} className="text-xs">
                    {lease.auto_renew ? 'Yes' : 'No'}
                  </Badge>
                }
              />
            </CardContent>
          </Card>

          {/* Countdown */}
          {(lease.status === 'active' || lease.status === 'expired') && (
            <LeaseCountdown endDate={lease.end_date} />
          )}

          {/* Terms & Conditions (Collapsible) */}
          {lease.terms_and_conditions && (
            <Card>
              <CardHeader
                className="cursor-pointer pb-3"
                onClick={() => setTermsOpen(!termsOpen)}
              >
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm">Terms & Conditions</CardTitle>
                  {termsOpen
                    ? <ChevronUp className="size-4 text-muted-foreground" />
                    : <ChevronDown className="size-4 text-muted-foreground" />}
                </div>
              </CardHeader>
              {termsOpen && (
                <CardContent className="pt-0">
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                    {lease.terms_and_conditions}
                  </p>
                </CardContent>
              )}
            </Card>
          )}

          {/* Payment History */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Payment History</CardTitle>
            </CardHeader>
            <CardContent>
              <DataTable
                columns={paymentColumns}
                data={payments}
                isLoading={paymentsLoading}
                emptyMessage="No payments recorded."
              />
            </CardContent>
          </Card>

          {/* Documents */}
          {documents.length > 0 && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Documents</CardTitle>
              </CardHeader>
              <CardContent>
                <DataTable
                  columns={documentColumns}
                  data={documents}
                  emptyMessage="No documents."
                />
              </CardContent>
            </Card>
          )}
        </div>

        {/* ── Right Column (1/3) ── */}
        <div className="space-y-4">
          {/* Tenant Card */}
          {tenant && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <User className="size-4" /> Tenant
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex items-center gap-3">
                  {tenant.profile_photo ? (
                    <img src={tenant.profile_photo} alt={tenantName} className="size-10 rounded-full object-cover" />
                  ) : (
                    <div className="size-10 rounded-full bg-primary/10 text-primary font-semibold text-sm flex items-center justify-center">
                      {getInitials(tenantName)}
                    </div>
                  )}
                  <div className="min-w-0">
                    <Link to={`/tenants/${tenant.id}`} className="text-sm font-medium hover:underline">
                      {tenantName}
                    </Link>
                    <StatusBadge status={tenant.status} />
                  </div>
                </div>
                <Separator />
                <div className="space-y-1 text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Mail className="size-3.5" /> {tenant.email}
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Phone className="size-3.5" /> {tenant.phone}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Unit Card */}
          {unit && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Building className="size-4" /> Unit
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <p className="text-sm text-muted-foreground">{property?.title ?? '—'}</p>
                <Link to={`/units/${unit.id}`} className="text-sm font-semibold hover:underline">
                  Unit {unit.unit_number}
                </Link>
                <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground mt-2">
                  {unit.floor != null && (
                    <div className="flex items-center gap-1"><Layers className="size-3" /> Floor {unit.floor}</div>
                  )}
                  {unit.bedrooms != null && (
                    <div className="flex items-center gap-1"><BedDouble className="size-3" /> {unit.bedrooms} Bed</div>
                  )}
                  {unit.bathrooms != null && (
                    <div className="flex items-center gap-1"><Bath className="size-3" /> {unit.bathrooms} Bath</div>
                  )}
                  {unit.area != null && (
                    <div className="flex items-center gap-1"><Ruler className="size-3" /> {unit.area} sqft</div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Landlord Card */}
          {landlord && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <User className="size-4" /> Landlord
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-1 text-sm">
                <p className="font-medium">{landlordName}</p>
                {landlord.email && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Mail className="size-3.5" /> {landlord.email}
                  </div>
                )}
                {landlord.phone && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Phone className="size-3.5" /> {landlord.phone}
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Action Buttons */}
          <Card>
            <CardContent className="pt-5 space-y-2">
              {can('leases-terminate') && lease.status === 'active' && (
                <Button
                  variant="destructive"
                  className="w-full"
                  onClick={() => setTerminateOpen(true)}
                >
                  <XCircle className="size-4 mr-2" />
                  Terminate Lease
                </Button>
              )}
              {can('leases-renew') && (lease.status === 'active' || lease.status === 'expiring') && (
                <Button
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
                  onClick={() => setRenewOpen(true)}
                >
                  <RefreshCw className="size-4 mr-2" />
                  Renew Lease
                </Button>
              )}
              <Button
                variant="outline"
                className="w-full"
                onClick={() => goTo(`/payments/create?lease_id=${id}`)}
              >
                <CreditCard className="size-4 mr-2" />
                Record Payment
              </Button>
              <Button
                variant="outline"
                className="w-full"
                onClick={handleDownloadPdf}
                disabled={downloadMutation.isPending}
              >
                {downloadMutation.isPending ? (
                  <Loader2 className="size-4 mr-2 animate-spin" />
                ) : (
                  <FileDown className="size-4 mr-2" />
                )}
                Download Lease PDF
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* ── Terminate Dialog ── */}
      <Dialog open={terminateOpen} onOpenChange={setTerminateOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Terminate Lease</DialogTitle>
          </DialogHeader>
          <TerminateLeaseForm
            onSubmit={handleTerminate}
            isLoading={terminateMutation.isPending}
          />
        </DialogContent>
      </Dialog>

      {/* ── Renew Dialog ── */}
      <Dialog open={renewOpen} onOpenChange={setRenewOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Renew Lease</DialogTitle>
          </DialogHeader>
          <RenewLeaseForm
            currentEndDate={lease.end_date}
            currentRentAmount={lease.rent_amount}
            onSubmit={handleRenew}
            isLoading={renewMutation.isPending}
          />
        </DialogContent>
      </Dialog>
    </div>
  )
}
