import { useEffect, useTransition } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Skeleton } from '@/components/ui/skeleton'
import PageHeader from '@/components/common/PageHeader'
import UserFormComponent from '@/components/forms/UserForm'
import { useUser, useCreateUser, useUpdateUser } from '@/hooks/useUsers'

function FormSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-8 w-40" />
      {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-lg" />)}
    </div>
  )
}

export default function UserForm() {
  const { id } = useParams()
  const isEdit = !!id
  const navigate = useNavigate()
  const [, startTransition] = useTransition()

  const { data: user, isLoading } = useUser(id)
  const createMutation = useCreateUser()
  const updateMutation = useUpdateUser()
  const isPending = createMutation.isPending || updateMutation.isPending

  const handleSubmit = (formData) => {
    if (isEdit) {
      updateMutation.mutate({ id, data: formData }, {
        onSuccess: () => startTransition(() => navigate(`/users/${id}`)),
      })
    } else {
      createMutation.mutate(formData, {
        onSuccess: (res) => {
          const newId = res?.data?.id ?? res?.data?.data?.id
          startTransition(() => navigate(newId ? `/users/${newId}` : '/users'))
        },
      })
    }
  }

  if (isEdit && isLoading) return <FormSkeleton />

  const defaultValues = isEdit && user ? {
    name:      user.name ?? '',
    email:     user.email ?? '',
    phone:     user.phone ?? '',
    password:  '',
    roles:     Array.isArray(user.roles)
      ? user.roles.map((r) => typeof r === 'string' ? r : r.name ?? r.slug ?? '')
      : [],
    is_active: user.is_active ?? true,
  } : undefined

  return (
    <div className="space-y-6">
      <PageHeader
        title={isEdit ? `Edit User` : 'Add User'}
        breadcrumbs={[
          { label: 'Users', href: '/users' },
          { label: isEdit ? 'Edit' : 'New' },
        ]}
      />

      <UserFormComponent
        defaultValues={defaultValues}
        onSubmit={handleSubmit}
        isLoading={isPending}
        isEdit={isEdit}
      />
    </div>
  )
}
