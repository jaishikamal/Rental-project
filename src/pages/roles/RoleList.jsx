import { useTransition, useMemo, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Eye, Pencil, Trash2, ShieldCheck } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import PageHeader from '@/components/common/PageHeader'
import DataTable from '@/components/common/DataTable'
import { useRoles, useDeleteRole } from '@/hooks/useRoles'
import { useConfirm } from '@/hooks/useConfirm'
import { usePermission } from '@/hooks/usePermission'
import { formatDate } from '@/utils/formatters'
import { ROUTES } from '@/config/routes'

const BUILTIN_ROLES = ['super-admin', 'admin', 'property-manager', 'landlord', 'tenant', 'maintenance-staff']

function buildColumns() {
  return [
    {
      key: 'name',
      label: 'Role Name',
      render: (row) => (
        <div className="flex items-center gap-2">
          <ShieldCheck className="size-4 text-muted-foreground shrink-0" />
          <span className="font-medium capitalize">{row.name.replace(/-/g, ' ')}</span>
          {BUILTIN_ROLES.includes(row.name) && (
            <Badge variant="outline" className="text-[10px] px-1.5 py-0">built-in</Badge>
          )}
        </div>
      ),
    },
    {
      key: 'permissions_count',
      label: 'Permissions',
      render: (row) => (
        <Badge variant="secondary">{row.permissions_count ?? row.permissions?.length ?? 0}</Badge>
      ),
    },
    {
      key: 'created_at',
      label: 'Created',
      sortable: true,
      render: (row) => (
        <span className="text-xs text-muted-foreground">{formatDate(row.created_at)}</span>
      ),
    },
  ]
}

export default function RoleList() {
  const navigate = useNavigate()
  const [, startTransition] = useTransition()
  const { can } = usePermission()
  const confirm = useConfirm()

  const { data, isLoading, isError, refetch } = useRoles()
  const deleteMutation = useDeleteRole()

  const roles = data ?? []
  const columns = useMemo(() => buildColumns(), [])

  const goTo = useCallback((path) => startTransition(() => navigate(path)), [navigate])

  const handleDelete = useCallback(async (role) => {
    if (BUILTIN_ROLES.includes(role.name)) return
    const ok = await confirm({
      title: `Delete "${role.name.replace(/-/g, ' ')}"?`,
      description: 'This will permanently remove this role. Users assigned to it will lose this role.',
      confirmLabel: 'Delete',
      variant: 'destructive',
    })
    if (ok) deleteMutation.mutate(role.id)
  }, [confirm, deleteMutation])

  const rowActions = useMemo(() => [
    {
      label: 'View / Edit',
      icon: <Eye className="size-3.5" />,
      onClick: (r) => goTo(ROUTES.ROLES.DETAIL(r.id)),
    },
    {
      label: 'Delete',
      icon: <Trash2 className="size-3.5" />,
      onClick: (r) => handleDelete(r),
      variant: 'destructive',
      show: (r) => can('assign-roles') && !BUILTIN_ROLES.includes(r.name),
    },
  ], [goTo, handleDelete, can])

  return (
    <div className="space-y-5">
      <PageHeader
        title="Roles & Permissions"
        breadcrumbs={[{ label: 'Roles & Permissions' }]}
        actions={[{
          label: 'Create Role',
          icon: <Plus className="size-4 mr-1" />,
          onClick: () => goTo(ROUTES.ROLES.CREATE),
          permission: 'assign-roles',
        }]}
      />

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-14 w-full rounded-lg" />
          ))}
        </div>
      ) : isError ? (
        <div className="flex flex-col items-center justify-center h-48 gap-3">
          <p className="text-sm text-muted-foreground">Failed to load roles.</p>
          <Button variant="outline" size="sm" onClick={() => refetch()}>Retry</Button>
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={roles}
          isLoading={isLoading}
          rowActions={rowActions}
          emptyMessage="No roles found."
        />
      )}
    </div>
  )
}
