import { useState, useMemo, useTransition, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Pencil, Trash2, ToggleRight, ShieldCheck, Mail, Phone,
  Calendar, UserCircle, Lock, Shield,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import PageHeader from '@/components/common/PageHeader'
import StatusBadge from '@/components/common/StatusBadge'
import AssignRoleForm from '@/components/forms/AssignRoleForm'
import { useUser, useUserPermissions, useDeleteUser, useAssignRole, useToggleActive } from '@/hooks/useUsers'
import { useConfirm } from '@/hooks/useConfirm'
import { usePermission } from '@/hooks/usePermission'
import { formatDate } from '@/utils/formatters'

function getInitials(name) {
  if (!name) return '?'
  return name.split(' ').slice(0, 2).map((w) => w[0]).join('').toUpperCase()
}

function DetailSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-8 w-48" />
      <div className="flex gap-6"><Skeleton className="size-20 rounded-full" /><div className="flex-1 space-y-2"><Skeleton className="h-5 w-40" /><Skeleton className="h-4 w-60" /></div></div>
      <Skeleton className="h-64 rounded-lg" />
    </div>
  )
}

export default function UserDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [, startTransition] = useTransition()
  const { can } = usePermission()
  const confirm = useConfirm()

  const { data: user, isLoading, isError, refetch } = useUser(id)
  const { data: permissionsData } = useUserPermissions(id)
  const deleteMutation = useDeleteUser()
  const assignRoleMutation = useAssignRole()
  const toggleActiveMutation = useToggleActive()

  const [roleDialogOpen, setRoleDialogOpen] = useState(false)

  const goTo = useCallback((path) => startTransition(() => navigate(path)), [navigate])

  const handleDelete = useCallback(async () => {
    const ok = await confirm({
      title: `Delete "${user?.name}"?`,
      description: 'This will permanently remove the user account.',
      confirmLabel: 'Delete',
      variant: 'destructive',
    })
    if (ok) deleteMutation.mutate(id, { onSuccess: () => goTo('/users') })
  }, [confirm, user, deleteMutation, id, goTo])

  const handleAssignRole = (formData) => {
    assignRoleMutation.mutate(
      { id, data: formData },
      { onSuccess: () => setRoleDialogOpen(false) },
    )
  }

  // Group permissions by prefix
  const groupedPermissions = useMemo(() => {
    const perms = permissionsData?.data ?? permissionsData ?? []
    const all = Array.isArray(perms) ? perms : []
    const groups = {}
    all.forEach((p) => {
      const name = typeof p === 'string' ? p : p.name ?? p.slug ?? ''
      const prefix = name.split('-')[0] || 'general'
      if (!groups[prefix]) groups[prefix] = []
      groups[prefix].push(name)
    })
    return groups
  }, [permissionsData])

  if (isLoading) return <DetailSkeleton />

  if (isError || !user) {
    return (
      <Alert variant="destructive">
        <AlertDescription className="flex items-center justify-between">
          Failed to load user.
          <Button variant="outline" size="sm" onClick={() => refetch()}>Retry</Button>
        </AlertDescription>
      </Alert>
    )
  }

  const u = user
  const roles = Array.isArray(u.roles) ? u.roles.map((r) => typeof r === 'string' ? r : r.name ?? r.slug ?? '') : []
  const currentRole = roles[0] ?? ''

  const headerActions = [
    { label: 'Edit Profile', icon: <Pencil className="size-4 mr-1" />, onClick: () => goTo(`/users/${id}/edit`), permission: 'users-edit' },
    { label: 'Assign Role', icon: <ShieldCheck className="size-4 mr-1" />, onClick: () => setRoleDialogOpen(true), permission: 'users-assign-roles', variant: 'outline' },
    {
      label: u.is_active ? 'Deactivate' : 'Activate',
      icon: <ToggleRight className="size-4 mr-1" />,
      onClick: () => toggleActiveMutation.mutate(id),
      permission: 'users-edit',
      variant: 'outline',
    },
    { label: 'Delete', icon: <Trash2 className="size-4 mr-1" />, onClick: handleDelete, permission: 'users-delete', variant: 'destructive' },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title={u.name}
        breadcrumbs={[
          { label: 'Users', href: '/users' },
          { label: u.name },
        ]}
        actions={headerActions}
      />

      {/* Profile card */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row items-start gap-6">
            {/* Avatar */}
            <div className="size-20 rounded-full bg-primary/10 text-primary font-bold text-2xl flex items-center justify-center shrink-0 ring-4 ring-background shadow">
              {u.avatar
                ? <img src={u.avatar} alt={u.name} className="w-full h-full object-cover rounded-full" />
                : getInitials(u.name)}
            </div>

            <div className="flex-1 space-y-3">
              <div>
                <h2 className="text-lg font-semibold">{u.name}</h2>
                <div className="flex flex-wrap items-center gap-2 mt-1">
                  {roles.map((r) => (
                    <Badge key={r} variant="secondary" className="capitalize">{r.replace(/-/g, ' ')}</Badge>
                  ))}
                  <StatusBadge status={u.is_active ? 'active' : 'inactive'} />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Mail className="size-4 shrink-0" />
                  <span>{u.email}</span>
                </div>
                {u.phone && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Phone className="size-4 shrink-0" />
                    <span>{u.phone}</span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Calendar className="size-4 shrink-0" />
                  <span>Joined {formatDate(u.created_at)}</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs defaultValue="permissions">
        <TabsList>
          <TabsTrigger value="permissions"><Shield className="size-3.5 mr-1.5" />Permissions</TabsTrigger>
          <TabsTrigger value="activity"><UserCircle className="size-3.5 mr-1.5" />Activity Log</TabsTrigger>
        </TabsList>

        <TabsContent value="permissions" className="mt-4">
          {Object.keys(groupedPermissions).length === 0 ? (
            <p className="text-sm text-muted-foreground italic">No permissions assigned.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Object.entries(groupedPermissions).map(([group, perms]) => (
                <Card key={group}>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm capitalize flex items-center gap-2">
                      <Lock className="size-3.5 text-muted-foreground" />
                      {group}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-1.5">
                      {perms.map((p) => (
                        <Badge key={p} variant="outline" className="text-xs">{p}</Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="activity" className="mt-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col items-center justify-center h-48 text-muted-foreground">
                <UserCircle className="size-12 mb-3 opacity-30" />
                <p className="text-sm">Activity log coming soon.</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Assign Role Dialog */}
      <Dialog open={roleDialogOpen} onOpenChange={setRoleDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Role — {u.name}</DialogTitle>
          </DialogHeader>
          <AssignRoleForm
            currentRole={currentRole}
            onSubmit={handleAssignRole}
            isLoading={assignRoleMutation.isPending}
          />
        </DialogContent>
      </Dialog>
    </div>
  )
}
