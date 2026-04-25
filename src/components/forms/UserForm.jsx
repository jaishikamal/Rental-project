import { useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Separator } from '@/components/ui/separator'
import FileUpload from '@/components/common/FileUpload'
import { ROLE_OPTIONS } from '@/utils/constants'

const schema = z.object({
  name:      z.string().min(2, 'Name is required'),
  email:     z.string().email('Invalid email address'),
  phone:     z.string().optional(),
  password:  z.string().min(8, 'Password must be at least 8 characters').optional().or(z.literal('')),
  roles:     z.array(z.string()).min(1, 'At least one role is required'),
  is_active: z.boolean().default(true),
})

/**
 * UserForm
 *
 * Props:
 *   defaultValues — partial user object for edit mode (password omitted)
 *   onSubmit      — (formData: FormData) => void
 *   isLoading     — disables submit
 *   isEdit        — hides required password field
 */
export default function UserForm({ defaultValues, onSubmit, isLoading = false, isEdit = false }) {
  const [avatar, setAvatar] = useState(null)

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name:      '',
      email:     '',
      phone:     '',
      password:  '',
      roles:     [],
      is_active: true,
      ...defaultValues,
    },
  })

  const watchedRoles = watch('roles') ?? []

  const toggleRole = (role) => {
    const next = watchedRoles.includes(role)
      ? watchedRoles.filter((r) => r !== role)
      : [...watchedRoles, role]
    setValue('roles', next, { shouldValidate: true })
  }

  const onFormSubmit = (data) => {
    const fd = new FormData()
    fd.append('name',      data.name)
    fd.append('email',     data.email)
    if (data.phone)    fd.append('phone',    data.phone)
    if (!isEdit && data.password) fd.append('password', data.password)
    data.roles.forEach((r) => fd.append('roles[]', r))
    fd.append('is_active', data.is_active ? '1' : '0')
    if (avatar) fd.append('avatar', avatar)
    if (isEdit) fd.append('_method', 'PUT')
    onSubmit(fd)
  }

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-5">
      {/* ── Basic Info ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="name">Full Name *</Label>
          <Input id="name" {...register('name')} placeholder="John Doe" />
          {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="email">Email *</Label>
          <Input id="email" {...register('email')} type="email" placeholder="john@example.com" />
          {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="phone">Phone</Label>
          <Input id="phone" {...register('phone')} placeholder="+977 98XXXXXXXX" />
        </div>

        {!isEdit && (
          <div className="space-y-1.5">
            <Label htmlFor="password">Password *</Label>
            <Input id="password" {...register('password')} type="password" placeholder="Min 8 characters" />
            {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
          </div>
        )}
      </div>

      <Separator />

      {/* ── Roles ── */}
      <div className="space-y-3">
        <div>
          <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
            Roles *
          </Label>
          {errors.roles && <p className="text-xs text-destructive mt-0.5">{errors.roles.message}</p>}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {ROLE_OPTIONS.map((role) => (
            <label key={role.value} className="flex items-center gap-2 cursor-pointer text-sm">
              <input
                type="checkbox"
                className="rounded border-border accent-primary"
                checked={watchedRoles.includes(role.value)}
                onChange={() => toggleRole(role.value)}
              />
              <span>{role.label}</span>
            </label>
          ))}
        </div>
      </div>

      <Separator />

      {/* ── Avatar ── */}
      <FileUpload
        onFilesSelected={setAvatar}
        accept={{ 'image/*': ['.jpg', '.jpeg', '.png'] }}
        maxSizeMB={2}
        maxFiles={1}
        label="Avatar (optional)"
        description="JPG or PNG, max 2MB"
      />

      <Separator />

      {/* ── Active toggle ── */}
      <div className="flex items-center justify-between">
        <div>
          <Label>Active</Label>
          <p className="text-xs text-muted-foreground">User can log in when active</p>
        </div>
        <Controller
          name="is_active"
          control={control}
          render={({ field }) => (
            <Switch checked={field.value} onCheckedChange={field.onChange} />
          )}
        />
      </div>

      {/* ── Submit ── */}
      <div className="flex justify-end gap-3 pt-2">
        <Button type="submit" disabled={isLoading}>
          {isLoading && <Loader2 className="mr-2 size-4 animate-spin" />}
          {isEdit ? 'Update User' : 'Create User'}
        </Button>
      </div>
    </form>
  )
}
