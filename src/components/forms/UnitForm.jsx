import { useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import FileUpload from '@/components/common/FileUpload'
import { UNIT_STATUSES } from '@/utils/constants'

const AMENITY_OPTIONS = [
  'air_conditioning', 'heating', 'internet', 'cable_tv',
  'washer', 'dryer', 'dishwasher', 'balcony', 'storage',
]

const schema = z.object({
  unit_number:     z.string().min(1, 'Unit number is required'),
  floor:           z.coerce.number().int('Floor must be an integer').optional().or(z.literal('')),
  bedrooms:        z.coerce.number().int().min(0, 'Cannot be negative'),
  bathrooms:       z.coerce.number().min(0).max(20),
  area_sqft:       z.coerce.number().positive('Area must be positive').optional().or(z.literal('')),
  rent_amount:     z.coerce.number().positive('Rent amount must be positive'),
  deposit_amount:  z.coerce.number().min(0),
  status:          z.string().min(1, 'Status is required'),
  description:     z.string().optional(),
  amenities:       z.array(z.string()).default([]),
})

/**
 * UnitForm
 *
 * Props:
 *   defaultValues — partial unit object for edit mode
 *   onSubmit      — (data: object) => void  (plain JSON, no FormData needed for units)
 *   isLoading     — disables submit
 *   isEdit        — changes label
 */
export default function UnitForm({ defaultValues, onSubmit, isLoading = false, isEdit = false }) {
  const [images, setImages] = useState([])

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
      unit_number:    '',
      floor:          '',
      bedrooms:       0,
      bathrooms:      1,
      area_sqft:      '',
      rent_amount:    '',
      deposit_amount: 0,
      status:         'available',
      description:    '',
      amenities:      [],
      ...defaultValues,
    },
  })

  const watchedAmenities = watch('amenities') ?? []

  const toggleAmenity = (value) => {
    const next = watchedAmenities.includes(value)
      ? watchedAmenities.filter((a) => a !== value)
      : [...watchedAmenities, value]
    setValue('amenities', next)
  }

  const onFormSubmit = (data) => {
    const payload = { ...data }
    // Clean up empty strings for optional numerics
    if (payload.floor === '') delete payload.floor
    if (payload.area_sqft === '') delete payload.area_sqft
    onSubmit(payload)
  }

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-5">
      {/* ── Identification ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="unit_number">Unit Number *</Label>
          <Input id="unit_number" {...register('unit_number')} placeholder="e.g. A-101" />
          {errors.unit_number && <p className="text-xs text-destructive">{errors.unit_number.message}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="floor">Floor</Label>
          <Input id="floor" {...register('floor')} type="number" placeholder="e.g. 3" />
          {errors.floor && <p className="text-xs text-destructive">{errors.floor.message}</p>}
        </div>
      </div>

      {/* ── Room counts ── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="bedrooms">Bedrooms</Label>
          <Input id="bedrooms" {...register('bedrooms')} type="number" min={0} />
          {errors.bedrooms && <p className="text-xs text-destructive">{errors.bedrooms.message}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="bathrooms">Bathrooms</Label>
          <Input id="bathrooms" {...register('bathrooms')} type="number" min={0} step={0.5} />
          {errors.bathrooms && <p className="text-xs text-destructive">{errors.bathrooms.message}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="area_sqft">Area (sq ft)</Label>
          <Input id="area_sqft" {...register('area_sqft')} type="number" min={0} placeholder="e.g. 850" />
          {errors.area_sqft && <p className="text-xs text-destructive">{errors.area_sqft.message}</p>}
        </div>
      </div>

      {/* ── Financials ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="rent_amount">Monthly Rent (NPR) *</Label>
          <Input id="rent_amount" {...register('rent_amount')} type="number" min={0} placeholder="e.g. 25000" />
          {errors.rent_amount && <p className="text-xs text-destructive">{errors.rent_amount.message}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="deposit_amount">Deposit Amount (NPR)</Label>
          <Input id="deposit_amount" {...register('deposit_amount')} type="number" min={0} placeholder="e.g. 50000" />
          {errors.deposit_amount && <p className="text-xs text-destructive">{errors.deposit_amount.message}</p>}
        </div>
      </div>

      {/* ── Status ── */}
      <div className="space-y-1.5">
        <Label>Status *</Label>
        <Controller
          name="status"
          control={control}
          render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger><SelectValue placeholder="Select status" /></SelectTrigger>
              <SelectContent>
                {UNIT_STATUSES.map((s) => (
                  <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
        {errors.status && <p className="text-xs text-destructive">{errors.status.message}</p>}
      </div>

      {/* ── Description ── */}
      <div className="space-y-1.5">
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" {...register('description')} placeholder="Unit description…" rows={3} />
      </div>

      <Separator />

      {/* ── Amenities ── */}
      <div className="space-y-3">
        <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
          Amenities
        </Label>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {AMENITY_OPTIONS.map((amenity) => (
            <label key={amenity} className="flex items-center gap-2 cursor-pointer text-sm">
              <input
                type="checkbox"
                className="rounded border-border accent-primary"
                checked={watchedAmenities.includes(amenity)}
                onChange={() => toggleAmenity(amenity)}
              />
              <span className="capitalize">{amenity.replace(/_/g, ' ')}</span>
            </label>
          ))}
        </div>
      </div>

      <Separator />

      {/* ── Images ── */}
      <FileUpload
        onFilesSelected={(files) => setImages(Array.isArray(files) ? files : files ? [files] : [])}
        accept={{ 'image/*': ['.jpg', '.jpeg', '.png', '.webp'] }}
        maxFiles={6}
        multiple
        label="Unit Images"
        description="Up to 6 images"
      />

      {/* ── Submit ── */}
      <div className="flex justify-end gap-3 pt-2">
        <Button type="submit" disabled={isLoading}>
          {isLoading && <Loader2 className="mr-2 size-4 animate-spin" />}
          {isEdit ? 'Update Unit' : 'Create Unit'}
        </Button>
      </div>
    </form>
  )
}
