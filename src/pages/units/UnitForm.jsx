import { useEffect, useTransition } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Skeleton } from '@/components/ui/skeleton'
import PageHeader from '@/components/common/PageHeader'
import UnitFormComponent from '@/components/forms/UnitForm'
import { useUnit, useCreateUnit, useUpdateUnit } from '@/hooks/useUnits'

function FormSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-8 w-40" />
      {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-lg" />)}
    </div>
  )
}

export default function UnitForm() {
  const { id, propertyId } = useParams()
  const isEdit = !!id
  const navigate = useNavigate()
  const [, startTransition] = useTransition()

  const { data: unit, isLoading } = useUnit(id)
  const createMutation = useCreateUnit()
  const updateMutation = useUpdateUnit()
  const isPending = createMutation.isPending || updateMutation.isPending

  const resolvedPropertyId = propertyId ?? unit?.property_id

  const handleSubmit = (data) => {
    if (isEdit) {
      updateMutation.mutate({ id, data }, {
        onSuccess: () => startTransition(() => navigate(`/units/${id}`)),
      })
    } else {
      createMutation.mutate({ propertyId: resolvedPropertyId, data }, {
        onSuccess: () => startTransition(() => navigate(`/properties/${resolvedPropertyId}/units`)),
      })
    }
  }

  if (isEdit && isLoading) return <FormSkeleton />

  const defaultValues = isEdit && unit ? {
    unit_number:    unit.unit_number ?? '',
    floor:          unit.floor ?? '',
    bedrooms:       unit.bedrooms ?? '',
    bathrooms:      unit.bathrooms ?? '',
    area:           unit.area ?? '',
    rent_amount:    unit.rent_amount ?? '',
    deposit_amount: unit.deposit_amount ?? '',
    status:         unit.status ?? 'available',
    amenities:      unit.amenities ?? [],
    description:    unit.description ?? '',
  } : undefined

  return (
    <div className="space-y-6">
      <PageHeader
        title={isEdit ? `Edit Unit #${unit?.unit_number ?? ''}` : 'Add Unit'}
        breadcrumbs={[
          { label: 'Properties', href: '/properties' },
          ...(resolvedPropertyId ? [{ label: 'Units', href: `/properties/${resolvedPropertyId}/units` }] : []),
          { label: isEdit ? 'Edit' : 'New' },
        ]}
      />

      <UnitFormComponent
        defaultValues={defaultValues}
        onSubmit={handleSubmit}
        isLoading={isPending}
        isEdit={isEdit}
      />
    </div>
  )
}
