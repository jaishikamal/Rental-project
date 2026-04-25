import { useState, useEffect, useMemo } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ChevronLeft, Save, ShieldCheck } from 'lucide-react'
import toast from 'react-hot-toast'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Card } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import PageHeader from '@/components/common/PageHeader'
import { useRole, useAllPermissions, useCreateRole, useUpdateRole } from '@/hooks/useRoles'
import { ROUTES } from '@/config/routes'

const BUILTIN_ROLES = ['super-admin', 'admin', 'property-manager', 'landlord', 'tenant', 'maintenance-staff']

export default function RoleDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isCreate = id === 'create'

  const { data: roleData,       isLoading: roleLoading }  = useRole(id)
  const { data: permissionsData, isLoading: permsLoading } = useAllPermissions()

  const createMutation = useCreateRole()
  const updateMutation = useUpdateRole()

  const role = roleData ?? null
  const isBuiltin = role ? BUILTIN_ROLES.includes(role.name) : false

  const grouped = useMemo(() => permissionsData?.grouped ?? {}, [permissionsData])
  const allKeys  = useMemo(() => permissionsData?.all ?? [], [permissionsData])

  const [name, setName]         = useState('')
  const [selected, setSelected] = useState(new Set())
  const [nameError, setNameError] = useState('')

  // Populate form when data loads
  useEffect(() => {
    if (!isCreate && role) {
      setName(role.name ?? '')
      setSelected(new Set(role.permissions ?? []))
    }
  }, [isCreate, role])

  // ── Permission toggle helpers ──────────────────────────────────────────────
  const toggle = (perm) => {
    setSelected((prev) => {
      const next = new Set(prev)
      next.has(perm) ? next.delete(perm) : next.add(perm)
      return next
    })
  }

  const toggleGroup = (groupPerms) => {
    const allChecked = groupPerms.every((p) => selected.has(p))
    setSelected((prev) => {
      const next = new Set(prev)
      groupPerms.forEach((p) => (allChecked ? next.delete(p) : next.add(p)))
      return next
    })
  }

  const toggleAll = () => {
    if (selected.size === allKeys.length) {
      setSelected(new Set())
    } else {
      setSelected(new Set(allKeys))
    }
  }

  // ── Submit ─────────────────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault()
    setNameError('')

    const trimmed = name.trim()
    if (!trimmed) {
      setNameError('Role name is required.')
      return
    }

    const payload = {
      name: trimmed,
      permissions: Array.from(selected),
    }

    try {
      if (isCreate) {
        await createMutation.mutateAsync(payload)
        toast.success('Role created.')
        navigate(ROUTES.ROLES.LIST)
      } else {
        await updateMutation.mutateAsync({ id, data: payload })
        toast.success('Role updated.')
      }
    } catch (err) {
      const msg = err?.message ?? 'Something went wrong.'
      if (err?.errors?.name) setNameError(err.errors.name[0])
      else toast.error(msg)
    }
  }

  const isLoading = (!isCreate && roleLoading) || permsLoading
  const isSaving  = createMutation.isPending || updateMutation.isPending

  // ── Loading skeleton ───────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-48 w-full rounded-lg" />
      </div>
    )
  }

  const groupEntries = Object.entries(grouped)

  return (
    <div className="space-y-6">
      <PageHeader
        title={isCreate ? 'Create Role' : `Edit Role: ${role?.name?.replace(/-/g, ' ') ?? ''}`}
        breadcrumbs={[
          { label: 'Roles & Permissions', href: ROUTES.ROLES.LIST },
          { label: isCreate ? 'Create' : 'Edit' },
        ]}
      />

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* ── Role name ─────────────────────────────────────────────── */}
        <Card className="p-5 space-y-4">
          <div className="flex items-center gap-2 mb-1">
            <ShieldCheck className="size-4 text-muted-foreground" />
            <h3 className="text-sm font-semibold">Role Details</h3>
            {isBuiltin && (
              <Badge variant="outline" className="text-[10px] px-1.5 py-0">built-in</Badge>
            )}
          </div>

          <div className="max-w-sm space-y-1.5">
            <Label htmlFor="role-name">Role Name</Label>
            <Input
              id="role-name"
              placeholder="e.g. accountant"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={isBuiltin}
            />
            {nameError && <p className="text-xs text-destructive">{nameError}</p>}
            {isBuiltin && (
              <p className="text-xs text-muted-foreground">Built-in role names cannot be changed.</p>
            )}
          </div>
        </Card>

        {/* ── Permissions ───────────────────────────────────────────── */}
        <Card className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">Permissions</h3>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="text-xs"
              onClick={toggleAll}
            >
              {selected.size === allKeys.length ? 'Deselect All' : 'Select All'}
            </Button>
          </div>

          <Separator />

          {groupEntries.length === 0 ? (
            <p className="text-sm text-muted-foreground">No permissions found.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {groupEntries.map(([group, perms]) => {
                const allChecked  = perms.every((p) => selected.has(p))
                const someChecked = perms.some((p) => selected.has(p))
                return (
                  <div key={group} className="space-y-2">
                    {/* Group header with select-all */}
                    <div className="flex items-center gap-2 pb-1 border-b border-border">
                      <Checkbox
                        id={`group-${group}`}
                        checked={allChecked}
                        data-state={someChecked && !allChecked ? 'indeterminate' : undefined}
                        onCheckedChange={() => toggleGroup(perms)}
                        className="size-3.5"
                      />
                      <label
                        htmlFor={`group-${group}`}
                        className="text-xs font-semibold text-muted-foreground uppercase tracking-wide cursor-pointer"
                      >
                        {group}
                      </label>
                      <Badge variant="outline" className="text-[10px] px-1 py-0 ml-auto">
                        {perms.filter((p) => selected.has(p)).length}/{perms.length}
                      </Badge>
                    </div>

                    {/* Individual permissions */}
                    <div className="space-y-1.5 pl-1">
                      {perms.map((perm) => (
                        <div key={perm} className="flex items-center gap-2">
                          <Checkbox
                            id={`perm-${perm}`}
                            checked={selected.has(perm)}
                            onCheckedChange={() => toggle(perm)}
                            className="size-3.5"
                          />
                          <label
                            htmlFor={`perm-${perm}`}
                            className="text-xs text-foreground cursor-pointer"
                          >
                            {perm}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </Card>

        {/* ── Actions ───────────────────────────────────────────────── */}
        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate(ROUTES.ROLES.LIST)}
          >
            <ChevronLeft className="size-4 mr-1" />
            Back
          </Button>
          <Button type="submit" disabled={isSaving}>
            <Save className="size-4 mr-1" />
            {isSaving ? 'Saving…' : isCreate ? 'Create Role' : 'Save Changes'}
          </Button>
          {selected.size > 0 && (
            <span className="text-xs text-muted-foreground ml-2">
              {selected.size} permission{selected.size !== 1 ? 's' : ''} selected
            </span>
          )}
        </div>
      </form>
    </div>
  )
}
