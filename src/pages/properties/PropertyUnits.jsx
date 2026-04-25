import { useState, useTransition, useCallback } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  Building2, Plus, BedDouble, Bath, Ruler, Eye, Pencil, Settings2,
  User, Calendar,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import PageHeader from '@/components/common/PageHeader'
import FilterBar from '@/components/common/FilterBar'
import StatusBadge from '@/components/common/StatusBadge'
import ChangeUnitStatusForm from '@/components/forms/ChangeUnitStatusForm'
import { usePropertyUnits } from '@/hooks/useUnits'
import { useChangeUnitStatus } from '@/hooks/useUnits'
import { useUrlParams } from '@/hooks/useUrlParams'
import { usePermission } from '@/hooks/usePermission'
import { UNIT_STATUSES } from '@/utils/constants'
import { formatCurrency, formatDate } from '@/utils/formatters'

const BEDROOM_OPTIONS = [
  { value: '1', label: '1 Bed' },
  { value: '2', label: '2 Beds' },
  { value: '3', label: '3 Beds' },
  { value: '4', label: '4 Beds' },
  { value: '5', label: '5+ Beds' },
]

const FILTERS = [
  { key: 'status',   label: 'Status',   type: 'select', options: UNIT_STATUSES },
  { key: 'bedrooms', label: 'Bedrooms', type: 'select', options: BEDROOM_OPTIONS },
  { key: 'min_rent', label: 'Min Rent', type: 'input' },
  { key: 'max_rent', label: 'Max Rent', type: 'input' },
]

// ── UnitCard ──────────────────────────────────────────────────────────────────
function UnitCard({ unit, propertyId, onChangeStatus }) {
  const navigate = useNavigate()
  const [, startTransition] = useTransition()
  const { can } = usePermission()

  const goTo = (path) => startTransition(() => navigate(path))

  return (
    <Card className="relative overflow-hidden flex flex-col">
      {/* Unit number badge */}
      <div className="absolute top-3 right-3 z-10">
        <Badge className="text-lg font-bold px-3 py-1">{unit.unit_number}</Badge>
      </div>

      <CardContent className="pt-6 flex-1 space-y-3">
        {/* Floor + Bed/Bath/Area */}
        <div className="space-y-2">
          {unit.floor != null && (
            <p className="text-xs text-muted-foreground">Floor {unit.floor}</p>
          )}
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            {unit.bedrooms != null && (
              <span className="flex items-center gap-1"><BedDouble className="size-3.5" />{unit.bedrooms}</span>
            )}
            {unit.bathrooms != null && (
              <span className="flex items-center gap-1"><Bath className="size-3.5" />{unit.bathrooms}</span>
            )}
            {unit.area != null && (
              <span className="flex items-center gap-1"><Ruler className="size-3.5" />{unit.area} sqft</span>
            )}
          </div>
        </div>

        {/* Rent & Deposit */}
        <div>
          <p className="text-xl font-bold">{formatCurrency(unit.rent_amount ?? 0)}</p>
          {unit.deposit_amount != null && (
            <p className="text-xs text-muted-foreground">Deposit: {formatCurrency(unit.deposit_amount)}</p>
          )}
        </div>

        {/* Status */}
        <StatusBadge status={unit.status ?? 'available'} />

        {/* Tenant info if occupied */}
        {unit.status === 'occupied' && unit.active_lease && (
          <div className="flex items-center gap-2 text-xs bg-muted/50 rounded-md p-2">
            <User className="size-3.5 text-muted-foreground shrink-0" />
            <span className="truncate font-medium">
              {unit.active_lease.tenant?.name ?? unit.active_lease.tenant_name ?? 'Tenant'}
            </span>
            {unit.active_lease.end_date && (
              <span className="flex items-center gap-1 text-muted-foreground ml-auto shrink-0">
                <Calendar className="size-3" />{formatDate(unit.active_lease.end_date)}
              </span>
            )}
          </div>
        )}
      </CardContent>

      <CardFooter className="gap-2 pt-0 pb-4">
        <Button size="sm" variant="outline" className="flex-1" onClick={() => goTo(`/units/${unit.id}`)}>
          <Eye className="size-3.5 mr-1" /> View
        </Button>
        {can('units-edit') && (
          <Button size="icon" variant="ghost" className="size-8" onClick={() => goTo(`/units/${unit.id}/edit`)}>
            <Pencil className="size-3.5" />
          </Button>
        )}
        {can('units-edit') && (
          <Button size="icon" variant="ghost" className="size-8" onClick={() => onChangeStatus(unit)}>
            <Settings2 className="size-3.5" />
          </Button>
        )}
      </CardFooter>
    </Card>
  )
}

// ── Skeleton ──────────────────────────────────────────────────────────────────
function UnitsSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: 6 }).map((_, i) => (
        <Card key={i}><CardContent className="pt-6 space-y-3">
          <Skeleton className="h-6 w-16 ml-auto" />
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-5 w-20" />
        </CardContent></Card>
      ))}
    </div>
  )
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function PropertyUnits() {
  const { propertyId } = useParams()
  const navigate = useNavigate()
  const [, startTransition] = useTransition()

  const { params, setParam, setParams, resetParams } = useUrlParams({ page: '1' })
  const { data, isLoading, isError, refetch } = usePropertyUnits(propertyId, params)

  const changeStatusMutation = useChangeUnitStatus()
  const [statusUnit, setStatusUnit] = useState(null)

  const units = data?.data ?? []

  const goTo = useCallback((path) => startTransition(() => navigate(path)), [navigate])

  const handleStatusSubmit = (formData) => {
    changeStatusMutation.mutate(
      { id: statusUnit.id, data: formData },
      { onSuccess: () => setStatusUnit(null) },
    )
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Units"
        breadcrumbs={[
          { label: 'Properties', href: '/properties' },
          { label: 'Units' },
        ]}
        actions={[{
          label: 'Add Unit',
          icon: <Plus className="size-4 mr-1" />,
          onClick: () => goTo(`/properties/${propertyId}/units/create`),
          permission: 'units-create',
        }]}
      />

      <FilterBar
        filters={FILTERS}
        values={params}
        onChange={(key, val) => setParams({ [key]: val, page: '1' })}
        onReset={() => resetParams()}
      />

      {isLoading ? (
        <UnitsSkeleton />
      ) : isError ? (
        <div className="flex flex-col items-center justify-center h-48 gap-3">
          <p className="text-sm text-muted-foreground">Failed to load units.</p>
          <Button variant="outline" size="sm" onClick={() => refetch()}>Retry</Button>
        </div>
      ) : units.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-48">
          <Building2 className="size-12 text-muted-foreground/30 mb-3" />
          <p className="text-sm text-muted-foreground">No units found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {units.map((u) => (
            <UnitCard key={u.id} unit={u} propertyId={propertyId} onChangeStatus={setStatusUnit} />
          ))}
        </div>
      )}

      {/* Change Status Dialog */}
      <Dialog open={statusUnit !== null} onOpenChange={(open) => !open && setStatusUnit(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change Unit Status — #{statusUnit?.unit_number}</DialogTitle>
          </DialogHeader>
          <ChangeUnitStatusForm
            currentStatus={statusUnit?.status}
            onSubmit={handleStatusSubmit}
            isLoading={changeStatusMutation.isPending}
          />
        </DialogContent>
      </Dialog>
    </div>
  )
}
