import { useTransition, useMemo, useCallback, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  Pencil, Trash2, ShieldBan, ShieldCheck, Mail, Phone, CreditCard,
  Briefcase, CalendarDays, Heart, Download, FileText, Loader2, Save,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/dialog'
import PageHeader from '@/components/common/PageHeader'
import DataTable from '@/components/common/DataTable'
import StatusBadge from '@/components/common/StatusBadge'
import {
  useTenant, useDeleteTenant, useBlacklistTenant, useVerifyTenant,
  useTenantLeaseHistory, useTenantPaymentHistory, useTenantDocuments,
  useUpdateTenant,
} from '@/hooks/useTenants'
import { useConfirm } from '@/hooks/useConfirm'
import { usePermission } from '@/hooks/usePermission'
import {
  formatDate, formatCurrency, formatMonthYear, getInitials,
} from '@/utils/formatters'

// ── Blacklist Dialog ──────────────────────────────────────────────────────────

function BlacklistDialog({ open, onOpenChange, tenant, mutation }) {
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (reason.trim().length < 10) {
      setError('Reason must be at least 10 characters.')
      return
    }
    mutation.mutate(
      { id: tenant?.id, data: { reason } },
      {
        onSuccess: () => {
          onOpenChange(false)
          setReason('')
          setError('')
        },
      },
    )
  }

  return (
    <Dialog open={open} onOpenChange={(v) => { onOpenChange(v); if (!v) { setReason(''); setError('') } }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Blacklist Tenant</DialogTitle>
          <DialogDescription>
            Provide the reason for blacklisting this tenant. This action can be reversed later.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="bl-reason">Reason *</Label>
            <Textarea
              id="bl-reason"
              value={reason}
              onChange={(e) => { setReason(e.target.value); setError('') }}
              placeholder="Explain why this tenant is being blacklisted…"
              rows={4}
            />
            {error && <p className="text-xs text-destructive">{error}</p>}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" variant="destructive" disabled={mutation.isPending}>
              {mutation.isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
              Blacklist
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

// ── Detail Skeleton ───────────────────────────────────────────────────────────

function DetailSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-8 w-48" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Skeleton className="h-96" />
        <div className="md:col-span-2 space-y-4">
          <Skeleton className="h-28" />
          <Skeleton className="h-64" />
        </div>
      </div>
    </div>
  )
}

// ── Info Row ──────────────────────────────────────────────────────────────────

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3 py-2">
      <Icon className="size-4 text-muted-foreground mt-0.5 shrink-0" />
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-sm font-medium break-all">{value || '—'}</p>
      </div>
    </div>
  )
}

// ── Status color for avatar ───────────────────────────────────────────────────

const STATUS_RING = {
  active:      'ring-emerald-400',
  inactive:    'ring-slate-300',
  blacklisted: 'ring-red-400',
}

// ── Main Component ────────────────────────────────────────────────────────────

export default function TenantDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [, startTransition] = useTransition()
  const { can } = usePermission()
  const confirm = useConfirm()

  const { data: tenant, isLoading, isError } = useTenant(id)
  const { data: leasesData, isLoading: leasesLoading }   = useTenantLeaseHistory(id)
  const { data: paymentsData, isLoading: paymentsLoading } = useTenantPaymentHistory(id)
  const { data: docsData, isLoading: docsLoading }         = useTenantDocuments(id)

  const deleteMutation    = useDeleteTenant()
  const blacklistMutation = useBlacklistTenant()
  const verifyMutation    = useVerifyTenant()
  const updateMutation    = useUpdateTenant()

  const [blacklistOpen, setBlacklistOpen] = useState(false)
  const [notes, setNotes]                 = useState('')
  const [notesInit, setNotesInit]         = useState(false)

  // Initialize notes once tenant loads
  if (tenant && !notesInit) {
    setNotes(tenant.notes ?? '')
    setNotesInit(true)
  }

  const goTo = useCallback(
    (path) => startTransition(() => navigate(path)),
    [navigate],
  )

  const handleDelete = useCallback(async () => {
    const name = tenant?.full_name ?? `${tenant?.first_name} ${tenant?.last_name}`
    const ok = await confirm({
      title: `Delete "${name}"?`,
      description: 'This will permanently remove the tenant and their records.',
      confirmLabel: 'Delete',
      variant: 'destructive',
    })
    if (ok) deleteMutation.mutate(id, { onSuccess: () => goTo('/tenants') })
  }, [confirm, deleteMutation, tenant, id, goTo])

  const handleSaveNotes = useCallback(() => {
    const fd = new FormData()
    fd.append('notes', notes)
    fd.append('_method', 'PUT')
    // Keep required fields
    fd.append('first_name', tenant.first_name)
    fd.append('last_name', tenant.last_name)
    fd.append('email', tenant.email)
    fd.append('phone', tenant.phone)
    updateMutation.mutate({ id, formData: fd })
  }, [updateMutation, id, notes, tenant])

  const leases   = leasesData?.leases ?? leasesData?.data ?? []
  const payments  = Array.isArray(paymentsData) ? paymentsData : (paymentsData?.data ?? [])
  const documents = Array.isArray(docsData) ? docsData : (docsData?.data ?? [])

  // ── Column defs ──

  const leaseColumns = useMemo(() => [
    {
      key: 'property_unit',
      label: 'Property / Unit',
      render: (row) => {
        const pName = row.property?.title ?? row.unit?.property?.title ?? '—'
        const uNum  = row.unit?.unit_number ?? '—'
        return <span className="text-sm">{pName} · Unit {uNum}</span>
      },
    },
    { key: 'start_date', label: 'Start', render: (r) => formatDate(r.start_date) },
    { key: 'end_date',   label: 'End',   render: (r) => formatDate(r.end_date) },
    { key: 'rent',       label: 'Rent',  render: (r) => formatCurrency(r.rent_amount) },
    { key: 'status',     label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'view',
      label: '',
      render: (r) => (
        <Button variant="ghost" size="sm" asChild>
          <Link to={`/leases/${r.id}`}>View</Link>
        </Button>
      ),
    },
  ], [])

  const paymentColumns = useMemo(() => [
    {
      key: 'month_year',
      label: 'Month',
      render: (r) => formatMonthYear(r.month_year),
    },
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
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    { key: 'method', label: 'Method', render: (r) => <span className="capitalize text-sm">{r.payment_method ?? r.method ?? '—'}</span> },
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

  if (isLoading) return <DetailSkeleton />

  if (isError || !tenant) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-3">
        <p className="text-sm text-muted-foreground">Tenant not found.</p>
        <Button variant="outline" size="sm" onClick={() => goTo('/tenants')}>
          Back to Tenants
        </Button>
      </div>
    )
  }

  const fullName = tenant.full_name ?? `${tenant.first_name} ${tenant.last_name}`
  const ring = STATUS_RING[tenant.status] ?? STATUS_RING.inactive

  return (
    <div className="space-y-6">
      <PageHeader
        title={fullName}
        breadcrumbs={[
          { label: 'Tenants', href: '/tenants' },
          { label: fullName },
        ]}
        actions={[
          {
            label: 'Edit',
            icon: <Pencil className="size-4 mr-1" />,
            onClick: () => goTo(`/tenants/${id}/edit`),
            permission: 'tenants-edit',
            variant: 'outline',
          },
          {
            label: 'Delete',
            icon: <Trash2 className="size-4 mr-1" />,
            onClick: handleDelete,
            permission: 'tenants-delete',
            variant: 'destructive',
          },
        ]}
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* ── Left: Profile Card ── */}
        <div className="space-y-4">
          <Card>
            <CardContent className="pt-6 flex flex-col items-center text-center">
              {/* Avatar */}
              {tenant.profile_photo ? (
                <img
                  src={tenant.profile_photo}
                  alt={fullName}
                  className={`size-20 rounded-full object-cover ring-4 ${ring}`}
                />
              ) : (
                <div className={`size-20 rounded-full flex items-center justify-center text-xl font-bold bg-primary/10 text-primary ring-4 ${ring}`}>
                  {getInitials(fullName)}
                </div>
              )}

              <h2 className="mt-3 text-xl font-semibold">{fullName}</h2>
              <p className="text-sm text-muted-foreground">{tenant.email}</p>

              <div className="mt-2">
                <StatusBadge status={tenant.status} />
              </div>

              {/* Action buttons */}
              <div className="flex flex-wrap gap-2 mt-4 justify-center">
                {can('tenants-edit') && tenant.status !== 'blacklisted' && (
                  <Button variant="destructive" size="sm" onClick={() => setBlacklistOpen(true)}>
                    <ShieldBan className="size-3.5 mr-1" /> Blacklist
                  </Button>
                )}
                {can('tenants-edit') && tenant.status === 'blacklisted' && (
                  <Button variant="outline" size="sm" onClick={() => verifyMutation.mutate(id)}>
                    <ShieldCheck className="size-3.5 mr-1" /> Unblacklist
                  </Button>
                )}
                {can('tenants-edit') && !tenant.is_verified && (
                  <Button variant="secondary" size="sm" onClick={() => verifyMutation.mutate(id)}>
                    <ShieldCheck className="size-3.5 mr-1" /> Verify
                  </Button>
                )}
              </div>
            </CardContent>

            <Separator />

            <CardContent className="pt-4 space-y-1">
              <InfoRow icon={Phone}        label="Phone"           value={tenant.phone} />
              <InfoRow icon={CreditCard}   label="National ID"     value={tenant.national_id} />
              <InfoRow icon={Briefcase}    label="Occupation"      value={tenant.occupation} />
              <InfoRow icon={CreditCard}   label="Monthly Income"  value={tenant.monthly_income ? formatCurrency(tenant.monthly_income) : null} />
              <InfoRow icon={CalendarDays} label="Date of Birth"   value={tenant.date_of_birth ? formatDate(tenant.date_of_birth) : null} />
            </CardContent>
          </Card>

          {/* Emergency Contact */}
          {(tenant.emergency_contact_name || tenant.emergency_contact_phone) && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Heart className="size-4 text-red-500" />
                  Emergency Contact
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm font-medium">{tenant.emergency_contact_name || '—'}</p>
                <p className="text-sm text-muted-foreground">{tenant.emergency_contact_phone || '—'}</p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* ── Right: Content ── */}
        <div className="md:col-span-2 space-y-5">
          {/* Current Lease Banner */}
          {tenant.active_lease && (
            <Card className="border-blue-200 bg-blue-50/50 dark:bg-blue-950/20 dark:border-blue-900">
              <CardContent className="pt-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-blue-600 dark:text-blue-400 uppercase tracking-wide">
                    Current Lease
                  </p>
                  <p className="text-sm font-semibold mt-1">
                    {tenant.active_lease.unit?.property?.title ?? '—'} · Unit{' '}
                    {tenant.active_lease.unit?.unit_number ?? '—'}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {formatDate(tenant.active_lease.start_date)} → {formatDate(tenant.active_lease.end_date)}
                    {' · '}
                    {formatCurrency(tenant.active_lease.rent_amount)}/mo
                  </p>
                </div>
                <Button size="sm" variant="outline" asChild>
                  <Link to={`/leases/${tenant.active_lease.id}`}>View Lease</Link>
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Tabs */}
          <Tabs defaultValue="leases">
            <TabsList>
              <TabsTrigger value="leases">Lease History</TabsTrigger>
              <TabsTrigger value="payments">Payment History</TabsTrigger>
              <TabsTrigger value="documents">Documents</TabsTrigger>
              <TabsTrigger value="notes">Notes</TabsTrigger>
            </TabsList>

            {/* Lease History Tab */}
            <TabsContent value="leases" className="mt-4">
              <DataTable
                columns={leaseColumns}
                data={leases}
                isLoading={leasesLoading}
                emptyMessage="No lease history."
              />
            </TabsContent>

            {/* Payment History Tab */}
            <TabsContent value="payments" className="mt-4">
              <DataTable
                columns={paymentColumns}
                data={payments}
                isLoading={paymentsLoading}
                emptyMessage="No payment history."
              />
            </TabsContent>

            {/* Documents Tab */}
            <TabsContent value="documents" className="mt-4">
              {docsLoading ? (
                <div className="space-y-3">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <Skeleton key={i} className="h-20 w-full" />
                  ))}
                </div>
              ) : documents.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">
                  No documents uploaded.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {documents.map((doc) => (
                    <Card key={doc.id}>
                      <CardContent className="pt-4 flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <FileText className="size-4 text-muted-foreground shrink-0" />
                            <p className="text-sm font-medium truncate">{doc.title}</p>
                          </div>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="secondary" className="text-xs capitalize">
                              {doc.type?.replace(/_/g, ' ') ?? 'Other'}
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              {formatDate(doc.uploaded_at ?? doc.created_at)}
                            </span>
                          </div>
                          {doc.expiry_date && (
                            <p className="text-xs text-muted-foreground mt-1">
                              Expires: {formatDate(doc.expiry_date)}
                            </p>
                          )}
                        </div>
                        <div className="flex gap-1 shrink-0">
                          {doc.file_url && (
                            <Button variant="ghost" size="icon" asChild>
                              <a href={doc.file_url} target="_blank" rel="noopener noreferrer">
                                <Download className="size-4" />
                              </a>
                            </Button>
                          )}
                          {can('documents-upload') && !doc.is_verified && (
                            <Button variant="ghost" size="icon" className="text-emerald-600">
                              <ShieldCheck className="size-4" />
                            </Button>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            {/* Notes Tab */}
            <TabsContent value="notes" className="mt-4">
              <Card>
                <CardContent className="pt-6 space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="tenant-notes">Notes</Label>
                    <Textarea
                      id="tenant-notes"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Add notes about this tenant…"
                      rows={6}
                    />
                  </div>
                  <div className="flex justify-end">
                    <Button
                      size="sm"
                      disabled={updateMutation.isPending || notes === (tenant.notes ?? '')}
                      onClick={handleSaveNotes}
                    >
                      {updateMutation.isPending ? (
                        <Loader2 className="mr-2 size-4 animate-spin" />
                      ) : (
                        <Save className="mr-2 size-4" />
                      )}
                      Save Notes
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Blacklist Dialog */}
      <BlacklistDialog
        open={blacklistOpen}
        onOpenChange={setBlacklistOpen}
        tenant={tenant}
        mutation={blacklistMutation}
      />
    </div>
  )
}
