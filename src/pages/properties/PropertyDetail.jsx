import { useMemo, useTransition, useCallback } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  Building2, Pencil, Trash2, Upload, Home, DollarSign, Wrench,
  MapPin, CheckCircle, XCircle, FileText, Users, ClipboardList,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Alert, AlertDescription } from '@/components/ui/alert'
import PageHeader from '@/components/common/PageHeader'
import StatCard from '@/components/common/StatCard'
import StatusBadge from '@/components/common/StatusBadge'
import DataTable from '@/components/common/DataTable'
import ImageGallery from '@/components/common/ImageGallery'
import { useProperty, usePropertyStats, useDeleteProperty, useUploadPropertyImages } from '@/hooks/useProperties'
import { useLeases } from '@/hooks/useLeases'
import { useMaintenanceRequests } from '@/hooks/useMaintenance'
import { useDocuments } from '@/hooks/useDocuments'
import { useConfirm } from '@/hooks/useConfirm'
import { usePermission } from '@/hooks/usePermission'
import { formatCurrency, formatDate } from '@/utils/formatters'

// ── Skeleton ──────────────────────────────────────────────────────────────────
function DetailSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-8 w-48" />
      <div className="grid grid-cols-3 gap-2"><Skeleton className="aspect-square" /><Skeleton className="aspect-square" /><Skeleton className="aspect-square" /></div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-lg" />)}</div>
      <Skeleton className="h-64 rounded-lg" />
    </div>
  )
}

// ── Property Units Tab ────────────────────────────────────────────────────────
function PropertyUnitList({ propertyId }) {
  const { data, isLoading } = useLeases({ property_id: propertyId, per_page: '100' })
  // We'll reuse the generic approach — this is a lightweight inline list
  // For a full unit list the PropertyUnits page is used
  return (
    <div className="text-sm text-muted-foreground">
      <p>View the full unit listing on the <Link to={`/properties/${propertyId}/units`} className="text-primary hover:underline">Units page</Link>.</p>
    </div>
  )
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function PropertyDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [, startTransition] = useTransition()
  const { can } = usePermission()
  const confirm = useConfirm()

  const { data: property, isLoading, isError, refetch } = useProperty(id)
  const { data: stats } = usePropertyStats(id)
  const deleteMutation = useDeleteProperty()

  // Tab data
  const { data: leasesData, isLoading: leasesLoading } = useLeases({ property_id: id, per_page: '50' })
  const { data: maintenanceData, isLoading: maintenanceLoading } = useMaintenanceRequests({ property_id: id, per_page: '50' })
  const { data: documentsData, isLoading: docsLoading } = useDocuments({ documentable_type: 'property', documentable_id: id, per_page: '50' })

  const goTo = useCallback((path) => startTransition(() => navigate(path)), [navigate])

  const handleDelete = useCallback(async () => {
    const ok = await confirm({
      title: `Delete "${property?.title}"?`,
      description: 'This will permanently remove the property and all associated units.',
      confirmLabel: 'Delete',
      variant: 'destructive',
    })
    if (ok) deleteMutation.mutate(id, { onSuccess: () => goTo('/properties') })
  }, [confirm, property, deleteMutation, id, goTo])

  // Unique tenants from leases
  const tenants = useMemo(() => {
    const leases = leasesData?.data ?? []
    const map = new Map()
    leases.forEach((l) => {
      if (l.tenant && !map.has(l.tenant.id ?? l.tenant_id)) {
        map.set(l.tenant.id ?? l.tenant_id, {
          id:   l.tenant.id ?? l.tenant_id,
          name: l.tenant.name ?? l.tenant_name ?? '—',
          email: l.tenant.email ?? '',
          unit:  l.unit?.unit_number ?? l.unit_number ?? '',
          lease_end: l.end_date,
          status: l.status,
        })
      }
    })
    return Array.from(map.values())
  }, [leasesData])

  // Columns
  const leaseColumns = useMemo(() => [
    { key: 'unit_number', label: 'Unit', render: (r) => r.unit?.unit_number ?? r.unit_number ?? '—' },
    { key: 'tenant_name', label: 'Tenant', render: (r) => r.tenant?.name ?? r.tenant_name ?? '—' },
    { key: 'start_date', label: 'Start', render: (r) => formatDate(r.start_date) },
    { key: 'end_date',   label: 'End',   render: (r) => formatDate(r.end_date) },
    { key: 'status',     label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ], [])

  const maintenanceColumns = useMemo(() => [
    { key: 'title', label: 'Title' },
    { key: 'unit',  label: 'Unit', render: (r) => r.unit?.unit_number ?? '—' },
    { key: 'priority', label: 'Priority', render: (r) => <StatusBadge status={r.priority} /> },
    { key: 'status',   label: 'Status',   render: (r) => <StatusBadge status={r.status} /> },
    { key: 'created_at', label: 'Submitted', render: (r) => formatDate(r.created_at) },
  ], [])

  const tenantColumns = useMemo(() => [
    { key: 'name', label: 'Name', render: (r) => <Link to={`/tenants/${r.id}`} className="text-primary hover:underline">{r.name}</Link> },
    { key: 'email', label: 'Email' },
    { key: 'unit',  label: 'Unit' },
    { key: 'lease_end', label: 'Lease Ends', render: (r) => formatDate(r.lease_end) },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ], [])

  if (isLoading) return <DetailSkeleton />

  if (isError || !property) {
    return (
      <Alert variant="destructive">
        <AlertDescription className="flex items-center justify-between">
          Failed to load property.
          <Button variant="outline" size="sm" onClick={() => refetch()}>Retry</Button>
        </AlertDescription>
      </Alert>
    )
  }

  const p = property

  const headerActions = [
    { label: 'Edit', icon: <Pencil className="size-4 mr-1" />, onClick: () => goTo(`/properties/${id}/edit`), permission: 'properties-edit' },
    { label: 'Delete', icon: <Trash2 className="size-4 mr-1" />, onClick: handleDelete, permission: 'properties-delete', variant: 'destructive' },
  ]

  const infoItems = [
    { label: 'Type',        value: <Badge variant="secondary" className="capitalize">{p.property_type ?? '—'}</Badge> },
    { label: 'City',        value: p.city ?? '—' },
    { label: 'State',       value: p.state ?? '—' },
    { label: 'Country',     value: p.country ?? '—' },
    { label: 'ZIP',         value: p.zip_code ?? '—' },
    { label: 'Total Units', value: p.total_units ?? 0 },
    { label: 'Status',      value: <StatusBadge status={p.is_active ? 'active' : 'inactive'} /> },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title={p.title}
        breadcrumbs={[
          { label: 'Properties', href: '/properties' },
          { label: p.title },
        ]}
        actions={headerActions}
      />

      {/* Images */}
      {p.images && p.images.length > 0 && (
        <Card>
          <CardHeader><CardTitle className="text-base">Images</CardTitle></CardHeader>
          <CardContent>
            <ImageGallery images={p.images} />
          </CardContent>
        </Card>
      )}

      {/* Info grid */}
      <Card>
        <CardHeader><CardTitle className="text-base">Property Information</CardTitle></CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {infoItems.map((item) => (
              <div key={item.label}>
                <p className="text-xs text-muted-foreground uppercase tracking-wide">{item.label}</p>
                <div className="mt-1 text-sm font-medium">{item.value}</div>
              </div>
            ))}
          </div>

          {/* Amenities */}
          {p.amenities && p.amenities.length > 0 && (
            <div className="mt-6">
              <p className="text-xs text-muted-foreground uppercase tracking-wide mb-2">Amenities</p>
              <div className="flex flex-wrap gap-1.5">
                {p.amenities.map((a) => (
                  <Badge key={a} variant="outline" className="capitalize">{a.replace(/_/g, ' ')}</Badge>
                ))}
              </div>
            </div>
          )}

          {/* Address */}
          {p.address && (
            <div className="mt-6">
              <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Address</p>
              <p className="text-sm flex items-center gap-1.5"><MapPin className="size-3.5 text-muted-foreground" />{p.address}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Google Maps */}
      {p.latitude && p.longitude && (
        <Card>
          <CardContent className="p-0 overflow-hidden rounded-lg">
            <iframe
              title="Property Location"
              src={`https://maps.google.com/maps?q=${encodeURIComponent(p.latitude)},${encodeURIComponent(p.longitude)}&z=15&output=embed`}
              className="w-full h-64 border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </CardContent>
        </Card>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard title="Total Units"       value={stats?.total_units ?? p.total_units ?? 0} icon={Home} color="blue" />
        <StatCard title="Occupied"           value={stats?.occupied_units ?? p.occupied_units ?? 0} icon={CheckCircle} color="green" />
        <StatCard title="Monthly Revenue"    value={formatCurrency(stats?.monthly_revenue ?? 0)} icon={DollarSign} color="purple" />
        <StatCard title="Open Maintenance"   value={stats?.open_maintenance ?? 0} icon={Wrench} color="amber" />
      </div>

      {/* Tabs */}
      <Tabs defaultValue="units">
        <TabsList>
          <TabsTrigger value="units"><Home className="size-3.5 mr-1.5" />Units</TabsTrigger>
          <TabsTrigger value="tenants"><Users className="size-3.5 mr-1.5" />Tenants</TabsTrigger>
          <TabsTrigger value="leases"><FileText className="size-3.5 mr-1.5" />Leases</TabsTrigger>
          <TabsTrigger value="maintenance"><Wrench className="size-3.5 mr-1.5" />Maintenance</TabsTrigger>
          <TabsTrigger value="documents"><ClipboardList className="size-3.5 mr-1.5" />Documents</TabsTrigger>
        </TabsList>

        {/* Units tab */}
        <TabsContent value="units" className="mt-4 space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">{stats?.total_units ?? p.total_units ?? 0} units in this property</p>
            {can('units-create') && (
              <Button size="sm" onClick={() => goTo(`/properties/${id}/units/create`)}>
                <Building2 className="size-4 mr-1" /> Add Unit
              </Button>
            )}
          </div>
          <Button variant="outline" size="sm" onClick={() => goTo(`/properties/${id}/units`)}>
            View All Units →
          </Button>
        </TabsContent>

        {/* Tenants tab */}
        <TabsContent value="tenants" className="mt-4">
          <DataTable
            columns={tenantColumns}
            data={tenants}
            isLoading={leasesLoading}
            emptyMessage="No tenants found for this property."
          />
        </TabsContent>

        {/* Leases tab */}
        <TabsContent value="leases" className="mt-4">
          <DataTable
            columns={leaseColumns}
            data={leasesData?.data ?? []}
            isLoading={leasesLoading}
            emptyMessage="No leases found."
            rowActions={[
              { label: 'View', icon: <FileText className="size-3.5" />, onClick: (r) => goTo(`/leases/${r.id}`) },
            ]}
          />
        </TabsContent>

        {/* Maintenance tab */}
        <TabsContent value="maintenance" className="mt-4">
          <DataTable
            columns={maintenanceColumns}
            data={maintenanceData?.data ?? []}
            isLoading={maintenanceLoading}
            emptyMessage="No maintenance requests."
            rowActions={[
              { label: 'View', icon: <Wrench className="size-3.5" />, onClick: (r) => goTo(`/maintenance/${r.id}`) },
            ]}
          />
        </TabsContent>

        {/* Documents tab */}
        <TabsContent value="documents" className="mt-4">
          {docsLoading ? (
            <div className="space-y-2">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}</div>
          ) : (documentsData?.data ?? []).length === 0 ? (
            <p className="text-sm text-muted-foreground italic">No documents attached.</p>
          ) : (
            <div className="space-y-2">
              {(documentsData.data).map((doc) => (
                <div key={doc.id} className="flex items-center justify-between p-3 border border-border rounded-lg">
                  <div className="flex items-center gap-3">
                    <FileText className="size-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">{doc.title ?? doc.original_name ?? 'Document'}</p>
                      <p className="text-xs text-muted-foreground">{doc.document_type ?? doc.type ?? ''} · {formatDate(doc.created_at)}</p>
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
    </div>
  )
}
