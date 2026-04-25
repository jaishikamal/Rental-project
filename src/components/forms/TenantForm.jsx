import { useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { format } from 'date-fns'
import { CalendarIcon, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import FileUpload from '@/components/common/FileUpload'
import { cn } from '@/lib/utils'

const TENANT_STATUSES = [
  { value: 'active',      label: 'Active' },
  { value: 'inactive',    label: 'Inactive' },
  { value: 'blacklisted', label: 'Blacklisted' },
]

const schema = z.object({
  first_name:              z.string().min(2, 'First name is required'),
  last_name:               z.string().min(2, 'Last name is required'),
  email:                   z.string().email('Invalid email address'),
  phone:                   z.string().min(7, 'Phone number is required'),
  date_of_birth:           z.date().optional().nullable(),
  national_id:             z.string().optional(),
  emergency_contact_name:  z.string().optional(),
  emergency_contact_phone: z.string().optional(),
  occupation:              z.string().optional(),
  monthly_income:          z.coerce.number().min(0).optional().or(z.literal('')),
  previous_address:        z.string().optional(),
  status:                  z.string().default('active'),
  notes:                   z.string().optional(),
})

/**
 * TenantForm
 *
 * Props:
 *   defaultValues — partial tenant object for edit mode
 *   onSubmit      — (formData: FormData) => void  (multipart for profile_photo)
 *   isLoading     — disables submit
 *   isEdit        — changes label
 */
export default function TenantForm({ defaultValues, onSubmit, isLoading = false, isEdit = false }) {
  const [profilePhoto, setProfilePhoto] = useState(null)
  const [dobOpen, setDobOpen] = useState(false)

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      first_name:              '',
      last_name:               '',
      email:                   '',
      phone:                   '',
      date_of_birth:           null,
      national_id:             '',
      emergency_contact_name:  '',
      emergency_contact_phone: '',
      occupation:              '',
      monthly_income:          '',
      previous_address:        '',
      status:                  'active',
      notes:                   '',
      ...defaultValues,
      date_of_birth: defaultValues?.date_of_birth
        ? new Date(defaultValues.date_of_birth)
        : null,
    },
  })

  const onFormSubmit = (data) => {
    const fd = new FormData()
    Object.entries(data).forEach(([k, v]) => {
      if (v == null || v === '') return
      if (k === 'date_of_birth' && v instanceof Date) {
        fd.append(k, format(v, 'yyyy-MM-dd'))
      } else {
        fd.append(k, v)
      }
    })
    if (profilePhoto) fd.append('profile_photo', profilePhoto)
    if (isEdit) fd.append('_method', 'PUT')
    onSubmit(fd)
  }

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
      {/* ── Personal Info ── */}
      <div className="space-y-4">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
          Personal Information
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="first_name">First Name *</Label>
            <Input id="first_name" {...register('first_name')} placeholder="John" />
            {errors.first_name && <p className="text-xs text-destructive">{errors.first_name.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="last_name">Last Name *</Label>
            <Input id="last_name" {...register('last_name')} placeholder="Doe" />
            {errors.last_name && <p className="text-xs text-destructive">{errors.last_name.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="email">Email *</Label>
            <Input id="email" {...register('email')} type="email" placeholder="john@example.com" />
            {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="phone">Phone *</Label>
            <Input id="phone" {...register('phone')} placeholder="+977 98XXXXXXXX" />
            {errors.phone && <p className="text-xs text-destructive">{errors.phone.message}</p>}
          </div>

          {/* Date of Birth */}
          <div className="space-y-1.5">
            <Label>Date of Birth</Label>
            <Controller
              name="date_of_birth"
              control={control}
              render={({ field }) => (
                <Popover open={dobOpen} onOpenChange={setDobOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        'w-full justify-start text-left font-normal',
                        !field.value && 'text-muted-foreground',
                      )}
                    >
                      <CalendarIcon className="mr-2 size-4" />
                      {field.value ? format(field.value, 'PPP') : 'Pick a date'}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={field.value ?? undefined}
                      onSelect={(d) => { field.onChange(d ?? null); setDobOpen(false) }}
                      captionLayout="dropdown-buttons"
                      fromYear={1940}
                      toYear={new Date().getFullYear() - 18}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              )}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="national_id">National ID / Passport</Label>
            <Input id="national_id" {...register('national_id')} placeholder="ID number" />
          </div>
        </div>
      </div>

      <Separator />

      {/* ── Emergency Contact ── */}
      <div className="space-y-4">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
          Emergency Contact
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="emergency_contact_name">Contact Name</Label>
            <Input id="emergency_contact_name" {...register('emergency_contact_name')} placeholder="Jane Doe" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="emergency_contact_phone">Contact Phone</Label>
            <Input id="emergency_contact_phone" {...register('emergency_contact_phone')} placeholder="+977 98XXXXXXXX" />
          </div>
        </div>
      </div>

      <Separator />

      {/* ── Financial & Employment ── */}
      <div className="space-y-4">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
          Financial & Employment
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="occupation">Occupation</Label>
            <Input id="occupation" {...register('occupation')} placeholder="e.g. Software Engineer" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="monthly_income">Monthly Income (NPR)</Label>
            <Input id="monthly_income" {...register('monthly_income')} type="number" min={0} placeholder="e.g. 80000" />
            {errors.monthly_income && <p className="text-xs text-destructive">{errors.monthly_income.message}</p>}
          </div>
          <div className="sm:col-span-2 space-y-1.5">
            <Label htmlFor="previous_address">Previous Address</Label>
            <Textarea id="previous_address" {...register('previous_address')} placeholder="Previous rental address…" rows={2} />
          </div>
        </div>
      </div>

      <Separator />

      {/* ── Status & Notes ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label>Status</Label>
          <Controller
            name="status"
            control={control}
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger><SelectValue placeholder="Select status" /></SelectTrigger>
                <SelectContent>
                  {TENANT_STATUSES.map((s) => (
                    <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="notes">Notes</Label>
        <Textarea id="notes" {...register('notes')} placeholder="Optional notes about the tenant…" rows={3} />
      </div>

      <Separator />

      {/* ── Profile Photo ── */}
      <FileUpload
        onFilesSelected={setProfilePhoto}
        accept={{ 'image/*': ['.jpg', '.jpeg', '.png'] }}
        maxSizeMB={2}
        maxFiles={1}
        label="Profile Photo"
        description="JPG or PNG, max 2MB"
      />

      {/* ── Submit ── */}
      <div className="flex justify-end gap-3 pt-2">
        <Button type="submit" disabled={isLoading}>
          {isLoading && <Loader2 className="mr-2 size-4 animate-spin" />}
          {isEdit ? 'Update Tenant' : 'Create Tenant'}
        </Button>
      </div>
    </form>
  )
}
