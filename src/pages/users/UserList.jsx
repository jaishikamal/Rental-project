import { useTransition, useMemo, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Plus, Eye, Pencil, Trash2, ToggleLeft, ToggleRight, UserCircle,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import PageHeader from '@/components/common/PageHeader'
import FilterBar from '@/components/common/FilterBar'
import DataTable from '@/components/common/DataTable'
import StatusBadge from '@/components/common/StatusBadge'
import { useUsers, useDeleteUser, useToggleActive } from '@/hooks/useUsers'
import { useUrlParams } from '@/hooks/useUrlParams'
import { useConfirm } from '@/hooks/useConfirm'
import { usePermission } from '@/hooks/usePermission'
import { ROLE_OPTIONS } from '@/utils/constants'
import { formatDate } from '@/utils/formatters'

const ACTIVE_OPTIONS = [
  { value: '1', label: 'Active' },
  { value: '0', label: 'Inactive' },
]

const FILTERS = [
  { key: 'search',    label: 'Search', type: 'input' },
  { key: 'role',      label: 'Role',   type: 'select', options: ROLE_OPTIONS },
  { key: 'is_active', label: 'Status', type: 'select', options: ACTIVE_OPTIONS },
]

function getInitials(name) {
  if (!name) return '?'
  return name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase()
}

function buildColumns() {
  return [
    {
      key: 'avatar', label: '',
      render: (row) => (
        <div className="size-9 rounded-full bg-primary/10 text-primary font-semibold text-xs flex items-center justify-center shrink-0">
          {row.avatar
            ? <img src={row.avatar} alt={row.name} className="w-full h-full object-cover rounded-full" />
            : getInitials(row.name)}
        </div>
      ),
    },
    { key: 'name',  label: 'Name',  sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'phone', label: 'Phone' },
    {
      key: 'roles', label: 'Roles',
      render: (row) => {
        const roles = Array.isArray(row.roles)
          ? row.roles.map((r) => typeof r === 'string' ? r : r.name ?? r.slug ?? '')
          : []
        return (
          <div className="flex flex-wrap gap-1">
            {roles.map((r) => <Badge key={r} variant="secondary" className="text-xs capitalize">{r.replace(/-/g, ' ')}</Badge>)}
            {roles.length === 0 && <span className="text-xs text-muted-foreground">—</span>}
          </div>
        )
      },
    },
    {
      key: 'is_active', label: 'Status',
      render: (row) => <StatusBadge status={row.is_active ? 'active' : 'inactive'} />,
    },
    {
      key: 'created_at', label: 'Joined', sortable: true,
      render: (row) => <span className="text-xs text-muted-foreground">{formatDate(row.created_at)}</span>,
    },
  ]
}

export default function UserList() {
  const navigate = useNavigate()
  const [, startTransition] = useTransition()
  const { can } = usePermission()
  const confirm = useConfirm()

  const { params, setParam, setParams, resetParams } = useUrlParams({ page: '1', per_page: '15' })

  const { data, isLoading, isError, refetch } = useUsers(params)
  const deleteMutation = useDeleteUser()
  const toggleActiveMutation = useToggleActive()

  const users     = data?.data ?? []
  const pagination = data?.meta ?? null
  const columns    = useMemo(() => buildColumns(), [])

  const goTo = useCallback((path) => startTransition(() => navigate(path)), [navigate])

  const handleDelete = useCallback(async (user) => {
    const ok = await confirm({
      title: `Delete "${user.name}"?`,
      description: 'This will permanently remove the user account.',
      confirmLabel: 'Delete',
      variant: 'destructive',
    })
    if (ok) deleteMutation.mutate(user.id)
  }, [confirm, deleteMutation])

  const handleToggleActive = useCallback((user) => {
    toggleActiveMutation.mutate(user.id)
  }, [toggleActiveMutation])

  const rowActions = useMemo(() => [
    { label: 'View', icon: <Eye className="size-3.5" />, onClick: (r) => goTo(`/users/${r.id}`) },
    { label: 'Edit', icon: <Pencil className="size-3.5" />, onClick: (r) => goTo(`/users/${r.id}/edit`), show: () => can('users-edit') },
    {
      label: 'Toggle Active',
      icon: <ToggleRight className="size-3.5" />,
      onClick: (r) => handleToggleActive(r),
      show: () => can('users-edit'),
    },
    { label: 'Delete', icon: <Trash2 className="size-3.5" />, onClick: (r) => handleDelete(r), variant: 'destructive', show: () => can('users-delete') },
  ], [goTo, handleDelete, handleToggleActive, can])

  return (
    <div className="space-y-5">
      <PageHeader
        title="Users"
        breadcrumbs={[{ label: 'Users' }]}
        actions={[{
          label: 'Add User',
          icon: <Plus className="size-4 mr-1" />,
          onClick: () => goTo('/users/create'),
          permission: 'users-create',
        }]}
      />

      <FilterBar
        filters={FILTERS}
        values={params}
        onChange={(key, val) => setParams({ [key]: val, page: '1' })}
        onReset={() => resetParams()}
      />

      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-14 w-full rounded-lg" />)}</div>
      ) : isError ? (
        <div className="flex flex-col items-center justify-center h-48 gap-3">
          <p className="text-sm text-muted-foreground">Failed to load users.</p>
          <Button variant="outline" size="sm" onClick={() => refetch()}>Retry</Button>
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={users}
          isLoading={isLoading}
          pagination={pagination}
          onPageChange={(p) => setParam('page', String(p))}
          onSort={(key, dir) => setParams({ sort: key, direction: dir })}
          rowActions={rowActions}
          emptyMessage="No users found."
        />
      )}
    </div>
  )
}
