import { useCallback, useTransition } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import PageHeader from '@/components/common/PageHeader'
import MaintenanceFormComponent from '@/components/forms/MaintenanceForm'
import { useCreateMaintenanceRequest } from '@/hooks/useMaintenance'
import { usePermission } from '@/hooks/usePermission'

export default function MaintenanceForm() {
  const navigate = useNavigate()
  const [, startTransition] = useTransition()
  const { is } = usePermission()
  const createMutation = useCreateMaintenanceRequest()

  const goTo = useCallback(
    (path) => startTransition(() => navigate(path)),
    [navigate],
  )

  const isTenant = is('tenant')

  const handleSubmit = useCallback((formData) => {
    createMutation.mutate(formData, {
      onSuccess: (res) => {
        const newId = res?.data?.id ?? res?.id
        goTo(newId ? `/maintenance/${newId}` : '/maintenance')
      },
    })
  }, [createMutation, goTo])

  return (
    <div className="space-y-5 max-w-2xl mx-auto">
      <PageHeader
        title="New Maintenance Request"
        breadcrumbs={[
          { label: 'Maintenance', href: '/maintenance' },
          { label: 'New Request' },
        ]}
        actions={[
          {
            label: 'Back',
            icon: <ArrowLeft className="size-4 mr-1" />,
            onClick: () => goTo('/maintenance'),
            variant: 'outline',
          },
        ]}
      />

      <MaintenanceFormComponent
        isAdmin={!isTenant}
        onSubmit={handleSubmit}
        isLoading={createMutation.isPending}
      />
    </div>
  )
}
