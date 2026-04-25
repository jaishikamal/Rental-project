import { useTransition, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Skeleton } from '@/components/ui/skeleton'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import PageHeader from '@/components/common/PageHeader'
import LeaseFormComponent from '@/components/forms/LeaseForm'
import { useLease, useCreateLease, useUpdateLease } from '@/hooks/useLeases'

export default function LeaseForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [, startTransition] = useTransition()
  const isEdit = !!id

  const { data: lease, isLoading: leaseLoading } = useLease(id)
  const createMutation = useCreateLease()
  const updateMutation = useUpdateLease()

  const goTo = useCallback(
    (path) => startTransition(() => navigate(path)),
    [navigate],
  )

  const handleSubmit = useCallback(
    (data) => {
      if (isEdit) {
        updateMutation.mutate(
          { id, data },
          { onSuccess: () => goTo(`/leases/${id}`) },
        )
      } else {
        createMutation.mutate(data, {
          onSuccess: (res) => {
            const newId = res?.data?.id ?? res?.id
            goTo(newId ? `/leases/${newId}` : '/leases')
          },
        })
      }
    },
    [isEdit, id, createMutation, updateMutation, goTo],
  )

  const isSubmitting = createMutation.isPending || updateMutation.isPending

  if (isEdit && leaseLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-[500px]" />
      </div>
    )
  }

  const title = isEdit ? 'Edit Lease' : 'Create Lease'

  const defaultValues = isEdit && lease
    ? {
        property_id:    lease.property_id ?? lease.property?.id ?? '',
        unit_id:        lease.unit_id ?? lease.unit?.id ?? '',
        tenant_id:      lease.tenant_id ?? lease.tenant?.id ?? '',
        start_date:     lease.start_date ? new Date(lease.start_date) : null,
        end_date:       lease.end_date ? new Date(lease.end_date) : null,
        rent_amount:    lease.rent_amount ?? '',
        deposit_amount: lease.deposit_amount ?? 0,
        lease_type:     lease.lease_type ?? 'fixed',
        auto_renew:     !!lease.auto_renew,
        notes:          lease.notes ?? '',
      }
    : undefined

  return (
    <div className="space-y-6">
      <PageHeader
        title={title}
        breadcrumbs={[
          { label: 'Leases', href: '/leases' },
          ...(isEdit && lease
            ? [{ label: lease.lease_code ?? `#${lease.id}`, href: `/leases/${id}` }]
            : []),
          { label: isEdit ? 'Edit' : 'Create' },
        ]}
      />

      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <LeaseFormComponent
            defaultValues={defaultValues}
            onSubmit={handleSubmit}
            isLoading={isSubmitting}
          />
        </CardContent>
      </Card>
    </div>
  )
}
