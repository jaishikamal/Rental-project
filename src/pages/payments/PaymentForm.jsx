import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import PageHeader from '@/components/common/PageHeader'
import PaymentFormComponent from '@/components/forms/PaymentForm'
import { useCreatePayment } from '@/hooks/usePayments'
import { useLeases } from '@/hooks/useLeases'
import usePageTitle from '@/hooks/usePageTitle'

export default function PaymentForm() {
  usePageTitle('Create Payment')
  const navigate = useNavigate()

  // Load all active leases (up to 100) to populate the dropdown
  const { data: leasesData, isLoading: leasesLoading } = useLeases({
    status: 'active',
    per_page: 100,
  })

  const createPayment = useCreatePayment()

  // Map API lease shape → what PaymentFormComponent expects
  const leaseOptions = (leasesData?.data ?? []).map((l) => ({
    id: l.id,
    lease_code: l.lease_code ?? `Lease #${l.id}`,
    tenant_name:
      l.tenant?.full_name ||
      `${l.tenant?.first_name ?? ''} ${l.tenant?.last_name ?? ''}`.trim() ||
      `Tenant #${l.tenant_id ?? '?'}`,
    unit_number: l.property_unit?.unit_number ?? '-',
  }))

  const handleSubmit = (data) => {
    // Combine month + year into YYYY-MM format required by the backend
    const month_year = data.month && data.year
      ? `${data.year}-${String(data.month).padStart(2, '0')}`
      : undefined

    const { month, year, ...rest } = data
    createPayment.mutate(
      { ...rest, ...(month_year ? { month_year } : {}) },
      { onSuccess: () => navigate('/payments') },
    )
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Create Payment"
        breadcrumbs={[
          { label: 'Payments', href: '/payments' },
          { label: 'Create' },
        ]}
        actions={[
          {
            label: 'Back',
            icon: <ArrowLeft className="size-4 mr-1" />,
            onClick: () => navigate('/payments'),
            variant: 'outline',
          },
        ]}
      />

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>New Payment Record</CardTitle>
        </CardHeader>
        <CardContent>
          {leasesLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-10 w-full rounded" />
              ))}
            </div>
          ) : (
            <PaymentFormComponent
              leases={leaseOptions}
              onSubmit={handleSubmit}
              isLoading={createPayment.isPending}
            />
          )}
        </CardContent>
      </Card>
    </div>
  )
}
