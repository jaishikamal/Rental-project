import { useState, useMemo, useTransition, useCallback } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  Pencil, Trash2, Settings2, BedDouble, Bath, Ruler, Layers,
  DollarSign, FileText, Wrench, Calendar, User, ClipboardList,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import PageHeader from '@/components/common/PageHeader'
import StatusBadge from '@/components/common/StatusBadge'
import DataTable from '@/components/common/DataTable'
import ImageGallery from '@/components/common/ImageGallery'
import ChangeUnitStatusForm from '@/components/forms/ChangeUnitStatusForm'
import { useUnit, useDeleteUnit, useChangeUnitStatus } from '@/hooks/useUnits'
import { useLeases } from '@/hooks/useLeases'
import { useMaintenanceRequests } from '@/hooks/useMaintenance'
import { useDocuments } from '@/hooks/useDocuments'
import { useConfirm } from '@/hooks/useConfirm'
import { usePermission } from '@/hooks/usePermission'
import { formatCurrency, formatDate } from '@/utils/formatters'

function DetailSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-8 w-40" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-lg" />)}</div>
      <Skeleton className="h-64 rounded-lg" />
    </div>
  )
}

export default function UnitDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [, startTransition] = useTransition()
  const { can } = usePermission()
  const confirm = useConfirm()

  const { data: unit, isLoading, isError, refetch } = useUnit(id)
  const deleteMutation = useDeleteUnit()
  const changeStatusMutation = useChangeUnitStatus()
  const [statusOpen, setStatusOpen] = useState(false)

  // Tab data
  const { data: leasesData, isLoading: leasesLoading } = useLeases({ unit_id: id, per_page: '50' })
  const { data: maintenanceData, isLoading: maintenanceLoading } = useMaintenanceRequests({ unit_id: id, per_page: '50' })
  const { data: docsData, isLoading: docsLoading } = useDocuments({ documentable_type: 'unit', documentable_id: id, per_page: '50' })

  const goTo = useCallback((path) => startTransition(() => navigate(path)), [navigate])

  const handleDelete = useCallback(async () => {
    const ok = await confirm({
      title: `Delete Unit #${unit?.unit_number}?`,
      description: 'This will permanently remove the unit.',
      confirmLabel: 'Delete',
      variant: 'destructive',
    })
    if (ok) {
      const propId = unit?.property_id
      deleteMutation.mutate(id, { onSuccess: () => goTo(propId ? `/properties/${propId}/units` : '/properties') })
    }
  }, [confirm, unit, deleteMutation, id, goTo])

  const handleStatusSubmit = (formData) => {
    changeStatusMutation.mutate(
      { id, data: formData },
      { onSuccess: () => setStatusOpen(false) },
    )
  }

  const leaseColumns = useMemo(() => [
    { key: 'tenant_name', label: 'Tenant', render: (r) => r.tenant?.name ?? r.tenant_name ?? '—' },
    { key: 'start_date', label: 'Start', render: (r) => formatDate(r.start_date) },
    { key: 'end_date',   label: 'End',   render: (r) => formatDate(r.end_date) },
    { key: 'rent_amount', label: 'Rent',  render: (r) => formatCurrency(r.rent_amount) },
    { key: 'status',     label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ], [])

  const maintenanceColumns = useMemo(() => [
    { key: 'title', label: 'Title' },
    { key: 'category', label: 'Category', render: (r) => <Badge variant="secondary" className="capitalize">{r.category ?? '—'}</Badge> },
    { key: 'priority', label: 'Priority', render: (r) => <StatusBadge status={r.priority} /> },
    { key: 'status',   label: 'Status',   render: (r) => <StatusBadge status={r.status} /> },
    { key: 'created_at', label: 'Date', render: (r) => formatDate(r.created_at) },
  ], [])

  if (isLoading) return <DetailSkeleton />

  if (isError || !unit) {
    return (
      <Alert variant="destructive">
        <AlertDescription className="flex items-center justify-between">
          Failed to load unit.
          <Button variant="outline" size="sm" onClick={() => refetch()}>Retry</Button>
        </AlertDescription>
      </Alert>
    )
  }

  const u = unit
  const activeLease = u.active_lease ?? null

  const headerActions = [
    { label: 'Edit', icon: <Pencil className="size-4 mr-1" />, onClick: () => goTo(`/units/${id}/edit`), permission: 'units-edit' },
    { label: 'Change Status', icon: <Settings2 className="size-4 mr-1" />, onClick: () => setStatusOpen(true), permission: 'units-edit', variant: 'outline' },
    { label: 'Delete', icon: <Trash2 className="size-4 mr-1" />, onClick: handleDelete, permission: 'units-delete', variant: 'destructive' },
  ]

  const infoItems = [
    { label: 'Floor',    value: u.floor ?? '—',       icon: Layers },
    { label: 'Bedrooms', value: u.bedrooms ?? '—',    icon: BedDouble },
    { label: 'Bathrooms',value: u.bathrooms ?? '—',   icon: Bath },
    { label: 'Area',     value: u.area ? `${u.area} sqft` : '—', icon: Ruler },
    { label: 'Rent',     value: formatCurrency(u.rent_amount ?? 0), icon: DollarSign },
    { label: 'Deposit',  value: formatCurrency(u.deposit_amount ?? 0), icon: DollarSign },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Unit #${u.unit_number}`}
        breadcrumbs={[
          { label: 'Properties', href: '/properties' },
          ...(u.property ? [{ label: u.property.title ?? 'Property', href: `/properties/${u.property_id}` }] : []),
          { label: `Unit #${u.unit_number}` },
        ]}
        actions={headerActions}
      />

      {/* Info card */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Unit Information</CardTitle>
          <StatusBadge status={u.status ?? 'available'} />
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {infoItems.map((item) => (
              <div key={item.label} className="flex items-start gap-3">
                <item.icon className="size-4 text-muted-foreground mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">{item.label}</p>
                  <p className="text-sm font-medium">{item.value}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Amenities */}
          {u.amenities && u.amenities.length > 0 && (
            <div className="mt-6">
              <p className="text-xs text-muted-foreground uppercase tracking-wide mb-2">Amenities</p>
              <div className="flex flex-wrap gap-1.5">
                {u.amenities.map((a) => (
                  <Badge key={a} variant="outline" className="capitalize">{a.replace(/_/g, ' ')}</Badge>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Images */}
      {u.images && u.images.length > 0 && (
        <Card>
          <CardHeader><CardTitle className="text-base">Images</CardTitle></CardHeader>
          <CardContent><ImageGallery images={u.images} /></CardContent>
        </Card>
      )}

      {/* Current Lease */}
      {u.status === 'occupied' && activeLease && (
        <Card className="border-primary/20 bg-primary/5">
          <CardHeader><CardTitle className="text-base">Current Lease</CardTitle></CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <User className="size-4 text-muted-foreground" />
                  <Link to={`/tenants/${activeLease.tenant?.id ?? activeLease.tenant_id}`} className="text-sm font-medium text-primary hover:underline">
                    {activeLease.tenant?.name ?? activeLease.tenant_name ?? 'Tenant'}
                  </Link>
                </div>
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Calendar className="size-3" />
                    {formatDate(activeLease.start_date)} — {formatDate(activeLease.end_date)}
                  </span>
                  <span>{formatCurrency(activeLease.rent_amount ?? u.rent_amount)}/mo</span>
                </div>
                {activeLease.next_payment_date && (
                  <p className="text-xs text-muted-foreground">Next payment: {formatDate(activeLease.next_payment_date)}</p>
                )}
              </div>
              <Button size="sm" variant="outline" onClick={() => goTo(`/leases/${activeLease.id}`)}>
                View Lease
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tabs */}
      <Tabs defaultValue="leases">
        <TabsList>
          <TabsTrigger value="leases"><FileText className="size-3.5 mr-1.5" />Lease History</TabsTrigger>
          <TabsTrigger value="maintenance"><Wrench className="size-3.5 mr-1.5" />Maintenance</TabsTrigger>
          <TabsTrigger value="documents"><ClipboardList className="size-3.5 mr-1.5" />Documents</TabsTrigger>
        </TabsList>

        <TabsContent value="leases" className="mt-4">
          <DataTable
            columns={leaseColumns}
            data={leasesData?.data ?? []}
            isLoading={leasesLoading}
            emptyMessage="No lease history."
            rowActions={[
              { label: 'View', onClick: (r) => goTo(`/leases/${r.id}`) },
            ]}
          />
        </TabsContent>

        <TabsContent value="maintenance" className="mt-4">
          <DataTable
            columns={maintenanceColumns}
            data={maintenanceData?.data ?? []}
            isLoading={maintenanceLoading}
            emptyMessage="No maintenance requests."
            rowActions={[
              { label: 'View', onClick: (r) => goTo(`/maintenance/${r.id}`) },
            ]}
          />
        </TabsContent>

        <TabsContent value="documents" className="mt-4">
          {docsLoading ? (
            <div className="space-y-2">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}</div>
          ) : (docsData?.data ?? []).length === 0 ? (
            <p className="text-sm text-muted-foreground italic">No documents attached.</p>
          ) : (
            <div className="space-y-2">
              {(docsData.data).map((doc) => (
                <div key={doc.id} className="flex items-center justify-between p-3 border border-border rounded-lg">
                  <div className="flex items-center gap-3">
                    <FileText className="size-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">{doc.title ?? doc.original_name ?? 'Document'}</p>
                      <p className="text-xs text-muted-foreground">{formatDate(doc.created_at)}</p>
                    </div>
                  </div>
                  {doc.url && (
                    <Button size="sm" variant="outline" asChild>
                      <a href={doc.url} target="_blank" rel="noopener noreferrer">Download</a>
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Change Status Dialog */}
      <Dialog open={statusOpen} onOpenChange={setStatusOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change Unit Status — #{u.unit_number}</DialogTitle>
          </DialogHeader>
          <ChangeUnitStatusForm
            currentStatus={u.status}
            onSubmit={handleStatusSubmit}
            isLoading={changeStatusMutation.isPending}
          />
        </DialogContent>
      </Dialog>
    </div>
  )
}
