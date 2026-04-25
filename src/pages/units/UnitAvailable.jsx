import { useTransition } from 'react'
import { useNavigate } from 'react-router-dom'
import { BedDouble, Bath, Ruler, Building2, Eye, MapPin } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import PageHeader from '@/components/common/PageHeader'
import FilterBar from '@/components/common/FilterBar'
import { useAvailableUnits } from '@/hooks/useUnits'
import { useUrlParams } from '@/hooks/useUrlParams'
import { formatCurrency } from '@/utils/formatters'

const BEDROOM_OPTIONS = [
  { value: '1', label: '1 Bed' },
  { value: '2', label: '2 Beds' },
  { value: '3', label: '3 Beds' },
  { value: '4', label: '4 Beds' },
  { value: '5', label: '5+ Beds' },
]

const FILTERS = [
  { key: 'city',     label: 'City',     type: 'input' },
  { key: 'bedrooms', label: 'Bedrooms', type: 'select', options: BEDROOM_OPTIONS },
  { key: 'min_rent', label: 'Min Rent', type: 'input' },
  { key: 'max_rent', label: 'Max Rent', type: 'input' },
]

function AvailableUnitCard({ unit }) {
  const navigate = useNavigate()
  const [, startTransition] = useTransition()

  return (
    <Card className="flex flex-col overflow-hidden">
      <div className="aspect-video w-full bg-muted flex items-center justify-center">
        {unit.images?.[0] ? (
          <img src={unit.images[0]} alt={`Unit ${unit.unit_number}`} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/10 to-primary/5">
            <Building2 className="size-10 text-primary/30" />
          </div>
        )}
      </div>
      <CardContent className="pt-4 flex-1 space-y-2">
        <div>
          <h3 className="font-semibold text-foreground">
            Unit #{unit.unit_number}
          </h3>
          {(unit.property?.title ?? unit.property_name) && (
            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
              <MapPin className="size-3" />{unit.property?.title ?? unit.property_name}
              {unit.property?.city && `, ${unit.property.city}`}
            </p>
          )}
        </div>

        <p className="text-xl font-bold">{formatCurrency(unit.rent_amount ?? 0)}<span className="text-xs font-normal text-muted-foreground">/mo</span></p>

        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          {unit.bedrooms != null && <span className="flex items-center gap-1"><BedDouble className="size-3.5" />{unit.bedrooms}</span>}
          {unit.bathrooms != null && <span className="flex items-center gap-1"><Bath className="size-3.5" />{unit.bathrooms}</span>}
          {unit.area != null && <span className="flex items-center gap-1"><Ruler className="size-3.5" />{unit.area} sqft</span>}
        </div>

        <Badge variant="secondary" className="text-green-600">Available</Badge>
      </CardContent>
      <CardFooter className="pt-0 pb-4">
        <Button size="sm" className="w-full" onClick={() => startTransition(() => navigate(`/units/${unit.id}`))}>
          <Eye className="size-3.5 mr-1" /> View Details
        </Button>
      </CardFooter>
    </Card>
  )
}

function AvailableSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: 6 }).map((_, i) => (
        <Card key={i} className="overflow-hidden">
          <Skeleton className="aspect-video w-full" />
          <CardContent className="pt-4 space-y-2">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-6 w-24" />
            <Skeleton className="h-3 w-1/2" />
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

export default function UnitAvailable() {
  const { params, setParams, resetParams } = useUrlParams({ page: '1' })
  const { data, isLoading, isError, refetch } = useAvailableUnits(params)

  const units = data?.data ?? []

  return (
    <div className="space-y-5">
      <PageHeader
        title="Available Units"
        subtitle="Browse units currently available for rent"
        breadcrumbs={[{ label: 'Available Units' }]}
      />

      <FilterBar
        filters={FILTERS}
        values={params}
        onChange={(key, val) => setParams({ [key]: val, page: '1' })}
        onReset={() => resetParams()}
      />

      {isLoading ? (
        <AvailableSkeleton />
      ) : isError ? (
        <div className="flex flex-col items-center justify-center h-48 gap-3">
          <p className="text-sm text-muted-foreground">Failed to load available units.</p>
          <Button variant="outline" size="sm" onClick={() => refetch()}>Retry</Button>
        </div>
      ) : units.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-48">
          <Building2 className="size-12 text-muted-foreground/30 mb-3" />
          <p className="text-sm text-muted-foreground">No available units match your criteria.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {units.map((u) => <AvailableUnitCard key={u.id} unit={u} />)}
        </div>
      )}
    </div>
  )
}
