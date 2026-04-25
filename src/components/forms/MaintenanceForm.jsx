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
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Separator } from '@/components/ui/separator'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import FileUpload from '@/components/common/FileUpload'
import { cn } from '@/lib/utils'
import {
  MAINTENANCE_CATEGORIES, MAINTENANCE_PRIORITIES,
} from '@/utils/constants'
import { useProperties } from '@/hooks/useProperties'
import { usePropertyUnits } from '@/hooks/useUnits'

// ── Schemas ───────────────────────────────────────────────────────────────────

const tenantSchema = z.object({
  title:       z.string().min(5, 'Title must be at least 5 characters'),
  category:    z.string().min(1, 'Category is required'),
  priority:    z.string().default('medium'),
  description: z.string().min(20, 'Please describe the issue in at least 20 characters'),
})

const adminSchema = tenantSchema.extend({
  property_id:    z.coerce.number().positive('Property is required'),
  unit_id:        z.coerce.number().positive('Unit is required'),
  scheduled_date: z.date().optional().nullable(),
})

/**
 * MaintenanceForm
 *
 * Props:
 *   isAdmin       — shows property/unit selects + scheduled_date
 *   defaultValues — partial defaults
 *   onSubmit      — (formData: FormData) => void
 *   isLoading     — disables submit
 *   isEdit        — changes label
 */
export default function MaintenanceForm({
  isAdmin = false,
  defaultValues,
  onSubmit,
  isLoading = false,
  isEdit = false,
}) {
  const [images, setImages] = useState([])
  const [schedOpen, setSchedOpen] = useState(false)

  const schema = isAdmin ? adminSchema : tenantSchema

  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      title:          '',
      category:       '',
      priority:       'medium',
      description:    '',
      property_id:    '',
      unit_id:        '',
      scheduled_date: null,
      ...defaultValues,
    },
  })

  const watchedPropertyId = isAdmin ? watch('property_id') : null

  const { data: propertiesData } = useProperties({ per_page: 100 }, { enabled: isAdmin })
  const { data: unitsData }      = usePropertyUnits(watchedPropertyId || null, { enabled: isAdmin && !!watchedPropertyId })

  const properties = propertiesData?.data ?? []
  const units      = unitsData?.data ?? []

  const onFormSubmit = (data) => {
    const fd = new FormData()
    Object.entries(data).forEach(([k, v]) => {
      if (v == null || v === '') return
      if (k === 'scheduled_date' && v instanceof Date) {
        fd.append(k, format(v, 'yyyy-MM-dd'))
      } else {
        fd.append(k, v)
      }
    })
    images.forEach((img) => fd.append('images[]', img))
    if (isEdit) fd.append('_method', 'PUT')
    onSubmit(fd)
  }

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
      {/* ── Admin: Property & Unit ── */}
      {isAdmin && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Property *</Label>
              <Controller
                name="property_id"
                control={control}
                render={({ field }) => (
                  <Select value={String(field.value || '')} onValueChange={field.onChange}>
                    <SelectTrigger><SelectValue placeholder="Select property" /></SelectTrigger>
                    <SelectContent>
                      {properties.map((p) => (
                        <SelectItem key={p.id} value={String(p.id)}>{p.title}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.property_id && <p className="text-xs text-destructive">{errors.property_id.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label>Unit *</Label>
              <Controller
                name="unit_id"
                control={control}
                render={({ field }) => (
                  <Select value={String(field.value || '')} onValueChange={field.onChange} disabled={!watchedPropertyId}>
                    <SelectTrigger>
                      <SelectValue placeholder={watchedPropertyId ? 'Select unit' : 'Select property first'} />
                    </SelectTrigger>
                    <SelectContent>
                      {units.map((u) => (
                        <SelectItem key={u.id} value={String(u.id)}>{u.unit_number}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.unit_id && <p className="text-xs text-destructive">{errors.unit_id.message}</p>}
            </div>
          </div>
          <Separator />
        </>
      )}

      {/* ── Request Details ── */}
      <div className="space-y-1.5">
        <Label htmlFor="title">Title *</Label>
        <Input id="title" {...register('title')} placeholder="e.g. Leaking bathroom faucet" />
        {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label>Category *</Label>
          <Controller
            name="category"
            control={control}
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                <SelectContent>
                  {MAINTENANCE_CATEGORIES.map((c) => (
                    <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          {errors.category && <p className="text-xs text-destructive">{errors.category.message}</p>}
        </div>

        <div className="space-y-1.5">
          <Label>Priority</Label>
          <Controller
            name="priority"
            control={control}
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger><SelectValue placeholder="Select priority" /></SelectTrigger>
                <SelectContent>
                  {MAINTENANCE_PRIORITIES.map((p) => (
                    <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="description">Description *</Label>
        <Textarea
          id="description"
          {...register('description')}
          placeholder="Describe the issue in detail so our team can address it quickly…"
          rows={4}
        />
        {errors.description && <p className="text-xs text-destructive">{errors.description.message}</p>}
      </div>

      {/* ── Admin: Scheduled Date ── */}
      {isAdmin && (
        <div className="space-y-1.5">
          <Label>Scheduled Date</Label>
          <Controller
            name="scheduled_date"
            control={control}
            render={({ field }) => (
              <Popover open={schedOpen} onOpenChange={setSchedOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn('w-full sm:w-64 justify-start font-normal', !field.value && 'text-muted-foreground')}
                  >
                    <CalendarIcon className="mr-2 size-4" />
                    {field.value ? format(field.value, 'PPP') : 'Pick scheduled date'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={field.value ?? undefined}
                    onSelect={(d) => { field.onChange(d ?? null); setSchedOpen(false) }}
                    fromDate={new Date()}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            )}
          />
        </div>
      )}

      <Separator />

      {/* ── Images ── */}
      <FileUpload
        onFilesSelected={(files) => setImages(Array.isArray(files) ? files : files ? [files] : [])}
        accept={{ 'image/*': ['.jpg', '.jpeg', '.png'] }}
        maxFiles={5}
        multiple
        label="Photos (optional)"
        description="Attach up to 5 photos of the issue"
      />

      {/* ── Submit ── */}
      <div className="flex justify-end gap-3 pt-2">
        <Button type="submit" disabled={isLoading}>
          {isLoading && <Loader2 className="mr-2 size-4 animate-spin" />}
          {isEdit ? 'Update Request' : 'Submit Request'}
        </Button>
      </div>
    </form>
  )
}
