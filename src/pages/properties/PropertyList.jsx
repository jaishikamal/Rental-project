import { useState, useTransition, useMemo, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Building2, Plus, Eye, Pencil, Trash2, LayoutGrid, List, MapPin,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'
import PageHeader from '@/components/common/PageHeader'
import FilterBar from '@/components/common/FilterBar'
import DataTable from '@/components/common/DataTable'
import StatusBadge from '@/components/common/StatusBadge'
import { useProperties, useDeleteProperty } from '@/hooks/useProperties'
import { useUrlParams } from '@/hooks/useUrlParams'
import { useConfirm } from '@/hooks/useConfirm'
import { usePermission } from '@/hooks/usePermission'
import { PROPERTY_TYPES } from '@/utils/constants'
import { formatCurrency } from '@/utils/formatters'

const VIEW_KEY = 'property_view'

const FILTERS = [
  { key: 'search',    label: 'Search',  type: 'input' },
  { key: 'type',      label: 'Type',    type: 'select', options: PROPERTY_TYPES },
  { key: 'city',      label: 'City',    type: 'input' },
  { key: 'is_active', label: 'Status',  type: 'select', options: [
    { value: '1', label: 'Active' },
    { value: '0', label: 'Inactive' },
  ]},
]

// ── PropertyCard sub-component ────────────────────────────────────────────────
function PropertyCard({ property, onDelete }) {
  const navigate = useNavigate()
  const [, startTransition] = useTransition()
  const { can } = usePermission()
  const occupied = property.occupied_units ?? 0
  const total    = property.total_units    ?? 0
  const pct      = total > 0 ? Math.round((occupied / total) * 100) : 0

  const goTo = (path) => startTransition(() => navigate(path))

  return (
    <Card className="overflow-hidden flex flex-col">
      {/* Image / placeholder */}
      <div className="aspect-video w-full bg-muted relative overflow-hidden">
        {property.images?.[0] ? (
          <img src={property.images[0]} alt={property.title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/10 to-primary/5">
            <Building2 className="size-12 text-primary/30" />
          </div>
        )}
        <div className="absolute top-2 right-2">
          <StatusBadge status={property.is_active ? 'active' : 'inactive'} />
        </div>
      </div>

      <CardContent className="flex-1 pt-4 space-y-3">
        <div>
          <h3 className="font-semibold text-foreground truncate">{property.title}</h3>
          <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
            <MapPin className="size-3 shrink-0" />
            <span className="truncate">{property.city}</span>
            {property.property_type && (
              <Badge variant="secondary" className="ml-1 text-xs capitalize">{property.property_type}</Badge>
            )}
          </div>
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Occupancy</span>
            <span>{occupied}/{total} ({pct}%)</span>
          </div>
          <Progress value={pct} className="h-1.5" />
        </div>

        {property.monthly_revenue != null && (
          <p className="text-sm font-medium">
            {formatCurrency(property.monthly_revenue)}
            <span className="text-xs text-muted-foreground font-normal"> /mo</span>
          </p>
        )}
      </CardContent>

      <CardFooter className="gap-2 pt-0 pb-4">
        <Button size="sm" variant="outline" className="flex-1" onClick={() => goTo(`/properties/${property.id}`)}>
          View Units
        </Button>
        {can('properties-edit') && (
          <Button size="icon" variant="ghost" className="size-8" onClick={() => goTo(`/properties/${property.id}/edit`)}>
            <Pencil className="size-3.5" />
          </Button>
        )}
        {can('properties-delete') && (
          <Button size="icon" variant="ghost" className="size-8 text-destructive hover:text-destructive" onClick={() => onDelete(property)}>
            <Trash2 className="size-3.5" />
          </Button>
        )}
      </CardFooter>
    </Card>
  )
}

// ── Skeleton ──────────────────────────────────────────────────────────────────
function PropertySkeleton({ view }) {
  if (view === 'cards') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <Card key={i} className="overflow-hidden">
            <Skeleton className="aspect-video w-full" />
            <CardContent className="pt-4 space-y-3">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
              <Skeleton className="h-2 w-full" />
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }
  return (
    <div className="space-y-3">
      {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-14 w-full rounded-lg" />)}
    </div>
  )
}

// ── Column definitions ────────────────────────────────────────────────────────
function buildColumns() {
  return [
    {
      key: 'thumbnail', label: '',
      render: (row) => (
        <div className="size-[60px] rounded-md overflow-hidden bg-muted flex items-center justify-center shrink-0">
          {row.images?.[0]
            ? <img src={row.images[0]} alt={row.title} className="w-full h-full object-cover" />
            : <Building2 className="size-6 text-muted-foreground/40" />}
        </div>
      ),
    },
    { key: 'title', label: 'Title', sortable: true },
    { key: 'city',  label: 'City',  sortable: true },
    {
      key: 'property_type', label: 'Type',
      render: (row) => <Badge variant="secondary" className="capitalize">{row.property_type ?? '—'}</Badge>,
    },
    { key: 'total_units', label: 'Units', sortable: true },
    {
      key: 'occupancy', label: 'Occupancy',
      render: (row) => {
        const occ = row.occupied_units ?? 0
        const tot = row.total_units ?? 0
        const pct = tot > 0 ? Math.round((occ / tot) * 100) : 0
        return (
          <div className="min-w-[120px] space-y-1">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>{occ}/{tot}</span><span>{pct}%</span>
            </div>
            <Progress value={pct} className="h-1.5" />
          </div>
        )
      },
    },
    {
      key: 'is_active', label: 'Status',
      render: (row) => <StatusBadge status={row.is_active ? 'active' : 'inactive'} />,
    },
  ]
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function PropertyList() {
  const navigate = useNavigate()
  const [, startTransition] = useTransition()
  const { can } = usePermission()
  const confirm = useConfirm()

  const [view, setView] = useState(() => localStorage.getItem(VIEW_KEY) ?? 'table')
  const { params, setParam, setParams, resetParams } = useUrlParams({ page: '1', per_page: '15' })

  const { data, isLoading, isError, refetch } = useProperties(params)
  const deleteMutation = useDeleteProperty()

  const properties = data?.data ?? []
  const pagination = data?.meta ?? null
  const columns    = useMemo(() => buildColumns(), [])

  const goTo = useCallback((path) => startTransition(() => navigate(path)), [navigate])

  const switchView = (v) => { setView(v); localStorage.setItem(VIEW_KEY, v) }

  const handleDelete = useCallback(async (property) => {
    const ok = await confirm({
      title:        `Delete "${property.title}"?`,
      description:  'This action cannot be undone. All associated data will be removed.',
      confirmLabel: 'Delete',
      variant:      'destructive',
    })
    if (ok) deleteMutation.mutate(property.id)
  }, [confirm, deleteMutation])

  const rowActions = useMemo(() => [
    { label: 'View', icon: <Eye className="size-3.5" />, onClick: (r) => goTo(`/properties/${r.id}`) },
    { label: 'Edit', icon: <Pencil className="size-3.5" />, onClick: (r) => goTo(`/properties/${r.id}/edit`), show: () => can('properties-edit') },
    { label: 'Delete', icon: <Trash2 className="size-3.5" />, onClick: (r) => handleDelete(r), variant: 'destructive', show: () => can('properties-delete') },
  ], [goTo, handleDelete, can])

  return (
    <div className="space-y-5">
      <PageHeader
        title="Properties"
        breadcrumbs={[{ label: 'Properties' }]}
        actions={[{
          label: 'Add Property',
          icon: <Plus className="size-4 mr-1" />,
          onClick: () => goTo('/properties/create'),
          permission: 'properties-create',
        }]}
      />

      <FilterBar
        filters={FILTERS}
        values={params}
        onChange={(key, val) => setParams({ [key]: val, page: '1' })}
        onReset={() => resetParams()}
      />

      {/* View toggle */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {pagination?.total != null ? `${pagination.total} properties` : ''}
        </p>
        <div className="flex items-center gap-1 border border-border rounded-lg p-1">
          <Button size="icon" variant={view === 'table' ? 'secondary' : 'ghost'} className="size-7" onClick={() => switchView('table')} title="Table view">
            <List className="size-4" />
          </Button>
          <Button size="icon" variant={view === 'cards' ? 'secondary' : 'ghost'} className="size-7" onClick={() => switchView('cards')} title="Card view">
            <LayoutGrid className="size-4" />
          </Button>
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <PropertySkeleton view={view} />
      ) : isError ? (
        <div className="flex flex-col items-center justify-center h-48 gap-3">
          <p className="text-sm text-muted-foreground">Failed to load properties.</p>
          <Button variant="outline" size="sm" onClick={() => refetch()}>Retry</Button>
        </div>
      ) : view === 'cards' ? (
        <>
          {properties.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48">
              <Building2 className="size-12 text-muted-foreground/30 mb-3" />
              <p className="text-sm text-muted-foreground">No properties found.</p>
              {can('properties-create') && (
                <Button size="sm" className="mt-3" onClick={() => goTo('/properties/create')}>
                  <Plus className="size-4 mr-1" /> Add Property
                </Button>
              )}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {properties.map((p) => <PropertyCard key={p.id} property={p} onDelete={handleDelete} />)}
              </div>
              {pagination && pagination.last_page > 1 && (
                <div className="flex items-center justify-between text-sm text-muted-foreground pt-2">
                  <span>Page {pagination.current_page} of {pagination.last_page}</span>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" disabled={pagination.current_page <= 1} onClick={() => setParam('page', String(pagination.current_page - 1))}>Prev</Button>
                    <Button size="sm" variant="outline" disabled={pagination.current_page >= pagination.last_page} onClick={() => setParam('page', String(pagination.current_page + 1))}>Next</Button>
                  </div>
                </div>
              )}
            </>
          )}
        </>
      ) : (
        <DataTable
          columns={columns}
          data={properties}
          isLoading={isLoading}
          pagination={pagination}
          onPageChange={(p) => setParam('page', String(p))}
          onSort={(key, dir) => setParams({ sort: key, direction: dir })}
          rowActions={rowActions}
          emptyMessage="No properties found."
        />
      )}
    </div>
  )
}
