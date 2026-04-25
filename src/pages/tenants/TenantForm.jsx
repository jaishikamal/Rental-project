import { useEffect, useTransition, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import PageHeader from '@/components/common/PageHeader'
import TenantFormComponent from '@/components/forms/TenantForm'
import { useTenant, useCreateTenant, useUpdateTenant } from '@/hooks/useTenants'

export default function TenantForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [, startTransition] = useTransition()
  const isEdit = !!id

  const { data: tenant, isLoading: tenantLoading } = useTenant(id)
  const createMutation = useCreateTenant()
  const updateMutation = useUpdateTenant()

  const goTo = useCallback(
    (path) => startTransition(() => navigate(path)),
    [navigate],
  )

  const handleSubmit = useCallback(
    (formData) => {
      if (isEdit) {
        updateMutation.mutate(
          { id, formData },
          { onSuccess: () => goTo(`/tenants/${id}`) },
        )
      } else {
        createMutation.mutate(formData, {
          onSuccess: (data) => {
            const newId = data?.data?.id ?? data?.id
            goTo(newId ? `/tenants/${newId}` : '/tenants')
          },
        })
      }
    },
    [isEdit, id, createMutation, updateMutation, goTo],
  )

  const isSubmitting = createMutation.isPending || updateMutation.isPending

  if (isEdit && tenantLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-[600px]" />
      </div>
    )
  }

  const defaultValues = isEdit && tenant
    ? {
        first_name:              tenant.first_name ?? '',
        last_name:               tenant.last_name ?? '',
        email:                   tenant.email ?? '',
        phone:                   tenant.phone ?? '',
        date_of_birth:           tenant.date_of_birth ?? null,
        national_id:             tenant.national_id ?? '',
        emergency_contact_name:  tenant.emergency_contact_name ?? '',
        emergency_contact_phone: tenant.emergency_contact_phone ?? '',
        occupation:              tenant.occupation ?? '',
        monthly_income:          tenant.monthly_income ?? '',
        previous_address:        tenant.previous_address ?? '',
        status:                  tenant.status ?? 'active',
        notes:                   tenant.notes ?? '',
      }
    : undefined

  const title = isEdit ? 'Edit Tenant' : 'Add Tenant'

  return (
    <div className="space-y-6">
      <PageHeader
        title={title}
        breadcrumbs={[
          { label: 'Tenants', href: '/tenants' },
          ...(isEdit && tenant
            ? [{ label: tenant.full_name ?? `${tenant.first_name} ${tenant.last_name}`, href: `/tenants/${id}` }]
            : []),
          { label: isEdit ? 'Edit' : 'Create' },
        ]}
      />

      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <TenantFormComponent
            defaultValues={defaultValues}
            onSubmit={handleSubmit}
            isLoading={isSubmitting}
            isEdit={isEdit}
          />
        </CardContent>
      </Card>
    </div>
  )
}
